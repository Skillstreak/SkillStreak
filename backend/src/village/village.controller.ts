import { Controller, Get, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentPlayerId } from '../auth/current-player-id.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PlayersService } from '../players/players.service';
import { VillageService } from './village.service';
import type { VillageView } from './village.types';

@Controller(['api/v1/village', 'village'])
export class VillageController {
  constructor(
    private readonly villageService: VillageService,
    private readonly playersService: PlayersService,
  ) {}

  /**
   * GET /api/v1/village (spec I-004 v3 section 5.1).
   *
   * Authenticated endpoint, throttled to 12 req/min.
   * Returns aggregated arenas and anonymized team names via displayTeamNameFor.
   */
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 12, ttl: 60_000 } })
  @Get()
  async getVillage(@CurrentPlayerId() playerId: string): Promise<VillageView> {
    const player = await this.playersService.findById(playerId);
    const viewerTeamId = player ? player.teamId : null;
    return this.villageService.getVillageView(viewerTeamId);
  }
}
