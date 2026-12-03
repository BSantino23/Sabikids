import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { IncomingMessage } from 'node:http';

const SESSION_DURATION = 12 * 60 * 60 * 1000;
const COOKIE_NAME = 'sabikids_session';

@Injectable()
export class SessionService {
  private readonly sessions = new Map<string, { userId: number; expiresAt: number }>();

  start(userId: number, request: IncomingMessage) {
    const now = Date.now();
    for (const [token, session] of this.sessions) {
      if (session.expiresAt <= now) this.sessions.delete(token);
    }
    this.end(request);
    const token = randomBytes(32).toString('hex');
    this.sessions.set(token, { userId, expiresAt: now + SESSION_DURATION });
    return this.cookie(token, SESSION_DURATION / 1000);
  }

  getUserId(request: IncomingMessage) {
    const token = this.getToken(request);
    const session = this.sessions.get(token);
    if (!session || session.expiresAt <= Date.now()) {
      this.sessions.delete(token);
      throw new UnauthorizedException({ error: 'Iniciá sesión para continuar' });
    }
    return session.userId;
  }

  end(request: IncomingMessage) {
    this.sessions.delete(this.getToken(request));
    return this.cookie('', 0);
  }

  private getToken(request: IncomingMessage) {
    const cookie = request.headers.cookie?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE_NAME}=`));
    return cookie?.slice(COOKIE_NAME.length + 1) ?? '';
  }

  private cookie(token: string, maxAge: number) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${COOKIE_NAME}=${token}; Path=/api/auth; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
  }
}
