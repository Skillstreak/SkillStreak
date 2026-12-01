/**
 * TypeScript contract and DTO models for Skillstreak Village (I-004 v4).
 *
 * Implements:
 * - Ä1 (k-anonymity): Strict typing with number | null for activeNow (k >= 5)
 *   and activeToday (k >= 10). UI renders neutral fallback ("Lugnt i arenan"),
 *   never strings like "< 5".
 * - Ä2 (server cap): 60-min session cap and 60-min daily accumulation.
 * - Ä3 (ambient runners & team name protection): Purely client-side ambient graphics
 *   without session data, and strict team name filtering.
 */

export type VillageLevel = 'CALM' | 'SOME' | 'MANY' | 'VERY_MANY';

export type SportType =
  | 'FOOTBALL'
  | 'FLOORBALL'
  | 'ICE_HOCKEY'
  | 'HANDBALL'
  | 'ATHLETICS'
  | 'BASKETBALL'
  | 'TENNIS'
  | 'VOLLEYBALL'
  | 'SKATEBOARD'
  | 'SKIING'
  | 'RUGBY'
  | 'ROWING'
  | 'GOLF';

export interface VillageArena {
  /** One-off per response. Never a team id; do not store or log it. */
  slot: string;
  /** Already masked on the server (`villageTeamName`, ADR-0040). */
  name: string;
}

export interface VillageSport {
  /** Backend value, e.g. FLOORBALL. Mapped to a mascot key by `sportKey`. */
  sport: string;
  level: VillageLevel;
  /** Empty unless the viewer's team is opted in and at least 10 other
   * opted-in teams exist for the sport. */
  arenas: VillageArena[];
}

export interface VillageView {
  generatedAt: string;
  /** Owner preview while the village is off: every other arena is made up. */
  preview?: true;
  ownArena: {
    sport: string;
    name: string;
    /** Whether the viewer's own team is in the village (default false). */
    optedIn: boolean;
    /** True for the captain allowed to change `optedIn`. */
    canManage: boolean;
  };
  sports: VillageSport[];
}

/** Backend enum value -> lower-case mascot key (FLOORBALL -> floorball). */
export function sportKey(sport: string): string {
  return sport ? sport.toLowerCase() : 'floorball';
}

// ============================================================================
// I-004 v4 2D Pan Map DTOs & Contracts
// ============================================================================

/**
 * Aggregated arena summary for the 2D Village Map.
 * Notice: activeNow and activeToday are strictly number | null (Ä1).
 */
export interface ArenaSummaryDto {
  slot: string;
  sport: SportType;
  name: string;
  /** Active right now (timer running in last 5m). null if < 5 (k-anonymity k >= 5, Ä1). */
  activeNow: number | null;
  /** Unique active players today since midnight CET. null if < 10 (k-anonymity k >= 10, Ä1). */
  activeToday: number | null;
  /** Cumulative points contributed to VM-Guld. */
  totalPoints: number;
  level: VillageLevel;
  /** Whether this is the user's registered home team arena. */
  isOwn?: boolean;
  /** Filtered team name for home arena (passed through displayTeamNameFor, Ä3). */
  teamName?: string;
}

/**
 * Full village overview response (GET /village).
 */
export interface VillageOverviewResponseDto {
  generatedAt: string;
  ownArena: {
    sport: SportType;
    name: string;
    teamName: string;
    optedIn: boolean;
  } | null;
  arenas: ArenaSummaryDto[];
}

/**
 * Single team entry in division league standings table (Screen 2).
 * Strictly contains zero PII or individual player data (ADR-0008).
 */
export interface LeagueStandingItemDto {
  position: number;
  /** Team name filtered through displayTeamNameFor and age-code regex (Ä3). */
  teamName: string;
  pointsTotal: number;
  isOwnTeam: boolean;
}

/**
 * Summary for the user's own team in the league view.
 */
export interface OwnTeamLeagueSummaryDto {
  teamId: string;
  teamName: string;
  position: number;
  pointsTotal: number;
  pointsToday: number;
}

/**
 * Response for arena division league view (GET /village/arenas/:sport/league).
 */
export interface ArenaLeagueResponseDto {
  division: string;
  sport: SportType;
  totalTeams: number;
  ownTeam: OwnTeamLeagueSummaryDto;
  standings: LeagueStandingItemDto[];
}

/**
 * Exercise zone on the arena playing field (Screen 3).
 * Represents one of the 6 interactive zones (e.g. Finter, Passning, Avslut, etc.).
 */
export interface ArenaFieldZoneDto {
  id: number;
  name: string;
  sport: SportType;
  /** Relative 0..1 horizontal offset on the playing pitch. */
  relativeX: number;
  /** Relative 0..1 vertical offset on the playing pitch. */
  relativeY: number;
  /** Relative 0..1 width on the playing pitch. */
  relativeWidth: number;
  /** Relative 0..1 height on the playing pitch. */
  relativeHeight: number;
  drillId?: string;
  drillTitle?: string;
  description?: string;
  accentColor?: string;
}

/**
 * Client-side ambient runner particle (Ä3).
 * 100% decorative graphics along predefined street splines.
 * Zero connection to user sessions or real presence.
 */
export interface AmbientRunnerDto {
  id: string;
  pathId: string;
  /** Progress along the spline path (0..1). */
  t: number;
  /** Running speed in px/s or normalized units. */
  speed: number;
  color: string;
  direction: 1 | -1;
}

// ============================================================================
// Canvas Coordinate & Node Structures (2400x1600 px)
// ============================================================================

export interface MapCoordinatePoint {
  x: number;
  y: number;
}

export interface ArenaMapNode {
  id: string;
  name: string;
  sport: SportType;
  mascotKey?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Camera zoom & center target point. */
  anchor: MapCoordinatePoint;
  primaryColor: string;
  lineColor: string;
  role: string;
}

export interface SplinePathDefinition {
  id: string;
  name: string;
  length: number;
  points: MapCoordinatePoint[];
}

// ============================================================================
// Arena Drill Sheet & Home Drills Contracts (I-004 v4 / I-010)
// ============================================================================

export interface HomeDrillStep {
  stepNumber: number;
  instruction: string;
}

export interface HomeDrillDto {
  id: string;                         // e.g. 'innebandy_sidledshopp_teknik_v1'
  arenaId: string;                    // 'floorball' | 'football' | 'athletics' | etc.
  sportName: string;                  // 'Innebandy'
  title: string;                      // 'Sidledshopp och klubbkontroll'
  durationMinutes: number;            // 2 or 3
  points: number;                     // 2 or 3 (1 p/min)
  difficulty: 'Lätt' | 'Medel' | 'Utmanande';
  mascotId: string;                   // 'hare_floorball' | 'cheetah' | 'bear' | 'lynx' | 'lion'
  mascotName: string;                 // 'CoachHare'
  sportIcon?: string;                 // '🏑' | '⚽' | '🏃'
  equipmentHousehold: string[];       // ['Mjuk badhandduk', 'Mjuk boll', 'Klubba eller kvast']
  safetyWarnings: string[];           // Standardpunkter + övningsspecifika risker
  instructions: HomeDrillStep[];      // Steg-för-steg-instruktioner
  coachTip: string;                   // 'Tyst landning = bra landning!'
  praiseText: string;                 // 'Stabilt fotarbete! Du bygger snabbhet...'
  videoPromptDisabledUnder13?: boolean; // Under 13 years video prompt lock (GDPR art. 8, J13)
}

export interface ArenaDrillSheetProps {
  visible: boolean;
  arenaId: string | null;
  arenaSummary?: ArenaSummaryDto | null;
  /** Optional league data for Tab 2. Falls back to mock data if omitted (F1/F3). */
  league?: ArenaLeagueResponseDto | null;
  dailyMinutesAlreadyLogged?: number;
  onStartDrillTimer: (drill: HomeDrillDto) => void;
  onExploreZones?: () => void;
  onClose: () => void;
}
