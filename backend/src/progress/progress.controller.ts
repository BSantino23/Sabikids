import { Body, Controller, ForbiddenException, Get, Header, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { IncomingMessage } from 'node:http';
import { SessionService } from '../auth/session.service';
import { ProgressService } from './progress.service';
import { SaveProgressDto } from './dto/save-progress.dto';

@Controller('api/progress')
export class ProgressController {
  constructor(
    private readonly progressService: ProgressService,
    private readonly sessions: SessionService,
  ) {}

  @Get('microservice-health')
  microserviceHealth() {
    return this.progressService.getMicroserviceHealth();
  }

  @Get(':gameKey')
  @Header('Cache-Control', 'no-store')
  getGameProgress(
    @Req() request: IncomingMessage,
    @Param('gameKey') gameKey: string,
  ) {
    return this.progressService.getGameProgress(this.sessions.getUserId(request), gameKey);
  }

  @Get(':userId/:gameKey')
  @Header('Cache-Control', 'no-store')
  getLegacyGameProgress(
    @Req() request: IncomingMessage,
    @Param('userId', ParseIntPipe) userId: number,
    @Param('gameKey') gameKey: string,
  ) {
    const ownerId = this.sessions.getUserId(request);
    if (userId !== ownerId) throw new ForbiddenException({ error: 'Solo podés consultar tu propio progreso' });
    return this.progressService.getGameProgress(ownerId, gameKey);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  saveGameProgress(@Req() request: IncomingMessage, @Body() dto: SaveProgressDto) {
    return this.progressService.saveGameProgress({ ...dto, user_id: this.sessions.getUserId(request) });
  }
}
