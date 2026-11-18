/**
 * Village types and contracts (spec I-004 v3, section 5.1).
 *
 * Implements Krav K3:
 * - All team names in VillageArena.name must pass through displayTeamNameFor.
 * - Minimum 10 external qualified teams per sport (k-anonymity), otherwise arenas: [] and level: 'CALM'.
 * - slot is a one-off pseudonym (s1, s2, ...), never a real team ID.
 */

export type VillageLevel = 'CALM' | 'SOME' | 'MANY' | 'VERY_MANY';

export interface VillageArena {
  /** One-off per response. Never a team id; do not store or log it. */
  slot: string;
  /** Already passed through `displayTeamNameFor` on the server. */
  name: string;
}

export interface VillageSport {
  /** Backend sport value, e.g. FLOORBALL, FOOTBALL, ICE_HOCKEY */
  sport: string;
  level: VillageLevel;
  /** Empty unless at least 10 other qualified teams exist for the sport. */
  arenas: VillageArena[];
}

export interface VillageView {
  generatedAt: string;
  ownArena: { sport: string; name: string; optedIn: boolean } | null;
  sports: VillageSport[];
}
