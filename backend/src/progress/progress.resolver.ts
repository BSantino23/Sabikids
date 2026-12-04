import { ForbiddenException } from '@nestjs/common';
import { Args, Context, Int, Query, Resolver } from '@nestjs/graphql';
import { IncomingMessage } from 'node:http';
import { SessionService } from '../auth/session.service';
import { ProgressService } from './progress.service';
import { GameProgressType } from './game-progress.type';

@Resolver(() => GameProgressType)
export class ProgressResolver {
  constructor(
    private readonly progressService: ProgressService,
    private readonly sessions: SessionService,
  ) {}

  @Query(() => GameProgressType, {
    description: 'Consulta el progreso de un juego para la sesión activa.',
  })
  gameProgress(
    @Context('req') request: IncomingMessage,
    @Args('gameKey') gameKey: string,
    @Args('userId', { type: () => Int, nullable: true }) userId?: number,
  ) {
    const ownerId = this.sessions.getUserId(request);
    if (userId != null && userId !== ownerId) {
      throw new ForbiddenException({ error: 'Solo podés consultar tu propio progreso' });
    }
    return this.progressService.getGameProgress(ownerId, gameKey);
  }
}
