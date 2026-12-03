import {
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { MysqlDatabaseService } from '../database/mysql-database.service';
import { hashWerkzeugPassword, verifyWerkzeugPassword } from './password-hash';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface PublicUser {
  id_usuario: number;
  nombre: string;
  apellido: string;
  fecha_nacimiento: string;
  colegio: string;
  email: string;
  role: 'admin' | 'user';
}

interface UserRow extends RowDataPacket, Omit<PublicUser, 'role'> {
  password_hash: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly database: MysqlDatabaseService) {}

  async register(dto: RegisterDto) {
    if (!this.isCalendarDate(dto.fecha_nacimiento)) {
      throw new HttpException(
        { error: 'La fecha de nacimiento no es válida' },
        HttpStatus.BAD_REQUEST,
      );
    }

    const existing = await this.database.rows<UserRow>(
      'SELECT id_usuario FROM users WHERE email = ? LIMIT 1',
      [dto.email],
    );
    if (existing.length) {
      throw new ConflictException({ error: 'El email ya está registrado' });
    }

    const passwordHash = await hashWerkzeugPassword(dto.password);
    try {
      const result = (await this.database.execute(
        `INSERT INTO users
          (nombre, apellido, fecha_nacimiento, colegio, email, password_hash)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [dto.nombre, dto.apellido, dto.fecha_nacimiento, dto.colegio, dto.email, passwordHash],
      )) as ResultSetHeader;

      const users = await this.database.rows<UserRow>(
        `SELECT id_usuario, nombre, apellido,
                DATE_FORMAT(fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento,
                colegio, email, password_hash
         FROM users WHERE id_usuario = ? LIMIT 1`,
        [result.insertId],
      );
      return {
        mensaje: 'Usuario registrado correctamente',
        usuario: this.toPublicUser(users[0]),
      };
    } catch (error) {
      if ((error as { code?: string })?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException({ error: 'El email ya está registrado' });
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const users = await this.database.rows<UserRow>(
      `SELECT id_usuario, nombre, apellido,
              DATE_FORMAT(fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento,
              colegio, email, password_hash
       FROM users WHERE email = ? LIMIT 1`,
      [dto.email],
    );
    const user = users[0];
    if (!user || !(await verifyWerkzeugPassword(dto.password, user.password_hash))) {
      throw new HttpException(
        { error: 'Email o contraseña incorrectos' },
        HttpStatus.UNAUTHORIZED,
      );
    }

    return {
      mensaje: 'Inicio de sesión exitoso',
      usuario: this.toPublicUser(user),
    };
  }

  async getAccount(userId: number) {
    const [user] = await this.database.rows<UserRow>(
      `SELECT id_usuario, nombre, apellido,
              DATE_FORMAT(fecha_nacimiento, '%Y-%m-%d') AS fecha_nacimiento,
              colegio, email
       FROM users WHERE id_usuario = ?`,
      [userId],
    );
    if (!user) throw new UnauthorizedException({ error: 'La cuenta ya no está disponible' });
    return { usuario: this.toPublicUser(user) };
  }

  async getAccountProgress(userId: number) {
    await this.getAccount(userId);
    const progreso = await this.database.rows(
      `SELECT game_key, current_level, max_level, best_score, best_moves
       FROM game_progress WHERE user_id = ?
       ORDER BY updated_at DESC, game_key`,
      [userId],
    );
    return { progreso };
  }

  async listUsers(userId: number, pageValue?: string, searchValue?: string) {
    if (this.getRole(userId) !== 'admin') {
      throw new ForbiddenException({ error: 'El panel requiere una cuenta administradora' });
    }
    await this.getAccount(userId);

    const search = typeof searchValue === 'string' ? searchValue.trim().slice(0, 120) : '';
    const page = Math.max(1, Math.min(1_000_000, Number.parseInt(pageValue ?? '', 10) || 1));
    const pageSize = 10;
    const term = `%${search.replace(/[!%_]/g, '!$&')}%`;
    const condition = `WHERE CONCAT_WS(' ', nombre, apellido, email) LIKE ? ESCAPE '!'`;
    const [[counts], users] = await Promise.all([
      this.database.rows<RowDataPacket & { total: number; matched: number }>(
        `SELECT (SELECT COUNT(*) FROM users) AS total, COUNT(*) AS matched
         FROM users ${condition}`,
        [term],
      ),
      this.database.rows<Pick<UserRow, 'id_usuario' | 'nombre' | 'apellido' | 'email'> & RowDataPacket>(
        `SELECT id_usuario, nombre, apellido, email FROM users ${condition}
         ORDER BY apellido, nombre, id_usuario LIMIT ? OFFSET ?`,
        [term, pageSize, (page - 1) * pageSize],
      ),
    ]);

    return {
      usuarios: users.map((user) => ({ ...user, role: this.getRole(user.id_usuario) })),
      total: counts.total,
      coincidencias: counts.matched,
      pagina: page,
      porPagina: pageSize,
    };
  }

  private getRole(userId: number): PublicUser['role'] {
    const adminIds = process.env.ADMIN_USER_IDS?.split(',').map((id) => id.trim()) ?? [];
    return adminIds.includes(String(userId)) ? 'admin' : 'user';
  }

  private isCalendarDate(value: string): boolean {
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day;
  }

  private toPublicUser(user: UserRow): PublicUser {
    const { password_hash: _passwordHash, ...publicUser } = user;
    return { ...publicUser, role: this.getRole(user.id_usuario) };
  }
}
