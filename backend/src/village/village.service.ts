import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { displayTeamNameFor } from '../teams/display-team-name.util';
import { Team } from '../teams/entities/team.entity';
import type {
  VillageArena,
  VillageLevel,
  VillageSport,
  VillageView,
} from './village.types';

const K_ANONYMITY_THRESHOLD = 10;
const MAX_ARENAS_PER_SPORT = 25;
const DEFAULT_SPORTS = ['FLOORBALL', 'FOOTBALL', 'ICE_HOCKEY'];

@Injectable()
export class VillageService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}

  /**
   * Generates the VillageView for a viewing team.
   *
   * Enforces Krav K3:
   * 1. Every external arena team name is passed through displayTeamNameFor(viewerTeamId, team, { context: 'village' }).
   * 2. Non-namebuilder / free-text names are strictly masked for other teams.
   * 3. k-anonymity threshold (>=10 other qualified teams) is enforced before listing any arena names.
   * 4. slots are pseudonyms (s1, s2, ...), never team IDs.
   * 5. Own team is returned in ownArena with its own chosen name, excluded from external lists.
   */
  async getVillageView(viewerTeamId?: string | null): Promise<VillageView> {
    const generatedAt = this.getRoundedTimestamp();

    let ownArena: VillageView['ownArena'] = null;
    if (viewerTeamId) {
      const ownTeam = await this.teamRepository.findOne({
        where: { id: viewerTeamId },
      });
      if (ownTeam) {
        ownArena = {
          sport: 'FLOORBALL',
          name: ownTeam.name,
          optedIn: true,
        };
      }
    }

    // Load active teams (excluding internal test teams)
    const allTeams = await this.teamRepository.find({
      where: { isTest: false },
    });

    const sports: VillageSport[] = [];

    for (const sport of DEFAULT_SPORTS) {
      // Filter out the viewer's own team (S2: threshold and list count only OTHER teams)
      const otherTeams = allTeams.filter(
        (t) => (!viewerTeamId || t.id !== viewerTeamId) && !t.isTest,
      );

      // K-anonymity check: strictly requires at least 10 OTHER qualified teams
      if (otherTeams.length < K_ANONYMITY_THRESHOLD) {
        sports.push({
          sport,
          level: 'CALM',
          arenas: [],
        });
        continue;
      }

      const level = this.calculateVillageLevel(otherTeams.length);

      // Take up to MAX_ARENAS_PER_SPORT and map with anonymous slots and displayTeamNameFor
      const arenas: VillageArena[] = otherTeams
        .slice(0, MAX_ARENAS_PER_SPORT)
        .map((team, index) => {
          const maskedName = displayTeamNameFor(
            viewerTeamId,
            {
              id: team.id,
              name: team.name,
              nameStatus: team.nameStatus,
              isNameBuilder: team.isNameBuilder,
              sport,
            },
            { context: 'village' },
          );

          return {
            slot: `s${index + 1}`,
            name: maskedName,
          };
        });

      sports.push({
        sport,
        level,
        arenas,
      });
    }

    return {
      generatedAt,
      ownArena,
      sports,
    };
  }

  private calculateVillageLevel(teamCount: number): VillageLevel {
    if (teamCount < K_ANONYMITY_THRESHOLD) return 'CALM';
    if (teamCount <= 15) return 'SOME';
    if (teamCount <= 25) return 'MANY';
    return 'VERY_MANY';
  }

  private getRoundedTimestamp(): string {
    const now = new Date();
    const minutes = now.getMinutes();
    const roundedMinutes = Math.floor(minutes / 15) * 15;
    now.setMinutes(roundedMinutes, 0, 0);
    return now.toISOString();
  }
}
