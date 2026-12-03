import { Body, Controller, Get, Header, Post, Query, Req, Res } from '@nestjs/common';
import { IncomingMessage, ServerResponse } from 'node:http';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SessionService } from './session.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessions: SessionService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Header('Cache-Control', 'no-store')
  async login(
    @Body() dto: LoginDto,
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ) {
    const result = await this.authService.login(dto);
    response.setHeader('Set-Cookie', this.sessions.start(result.usuario.id_usuario, request));
    return result;
  }

  @Post('logout')
  @Header('Cache-Control', 'no-store')
  logout(@Req() request: IncomingMessage, @Res({ passthrough: true }) response: ServerResponse) {
    response.setHeader('Set-Cookie', this.sessions.end(request));
    return { mensaje: 'Sesión cerrada' };
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  me(@Req() request: IncomingMessage) {
    return this.authService.getAccount(this.sessions.getUserId(request));
  }

  @Get('me/progress')
  @Header('Cache-Control', 'no-store')
  progress(@Req() request: IncomingMessage) {
    return this.authService.getAccountProgress(this.sessions.getUserId(request));
  }

  @Get('admin/users')
  @Header('Cache-Control', 'no-store')
  users(
    @Req() request: IncomingMessage,
    @Query('page') page?: string,
    @Query('search') search?: string,
  ) {
    return this.authService.listUsers(this.sessions.getUserId(request), page, search);
  }
}
