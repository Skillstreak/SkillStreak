import { FIELD_ZONES_FOOTBALL } from './constants/mapCoordinates';
import {
  AmbientRunnerDto,
  ArenaFieldZoneDto,
  ArenaLeagueResponseDto,
  ArenaSummaryDto,
  SportType,
  VillageOverviewResponseDto,
  VillageView,
} from './villageTypes';

/**
 * Structured Mock Data Model for Skillstreak Village 2D (I-004 v4).
 *
 * Implements:
 * - Ä1: Strict null for activeNow (< 5) and activeToday (< 10) on Athletics, Golf, Rowing
 *   to verify fallback ("🌱 Lugnt i arenan" / "🌟 Nystartad idag") directly on 2D map.
 * - Ä2: Rest banner triggers when user has logged 60 min.
 * - Ä3: Masked team names via name builder without age codes.
 */

export const MOCK_VILLAGE_OVERVIEW: VillageOverviewResponseDto = {
  generatedAt: '2026-11-24T10:00:00.000Z',
  ownArena: {
    sport: 'FOOTBALL',
    name: 'Fotbollsarenan',
    teamName: 'Lag Blixten',
    optedIn: true,
  },
  arenas: [
    {
      slot: 's1',
      sport: 'FOOTBALL',
      name: 'Fotbollsarenan',
      activeNow: 48,
      activeToday: 342,
      totalPoints: 18450,
      level: 'VERY_MANY',
      isOwn: true,
      teamName: 'Lag Blixten',
    },
    {
      slot: 's2',
      sport: 'FLOORBALL',
      name: 'Innebandyhallen',
      activeNow: 36,
      activeToday: 285,
      totalPoints: 14200,
      level: 'MANY',
      isOwn: false,
      teamName: 'Lag Rakbanan',
    },
    {
      slot: 's3',
      sport: 'ICE_HOCKEY',
      name: 'Ishockeyrinken',
      activeNow: 22,
      activeToday: 190,
      totalPoints: 9800,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Isbrytarna',
    },
    {
      slot: 's4',
      sport: 'HANDBALL',
      name: 'Handbollshallen',
      activeNow: 19,
      activeToday: 165,
      totalPoints: 8300,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Hoppet',
    },
    {
      slot: 's5',
      sport: 'ATHLETICS',
      name: 'Friidrott & Fys',
      // Ä1 k-anonymity validation: values under threshold return strictly null
      activeNow: null,
      activeToday: null,
      totalPoints: 11200,
      level: 'CALM',
      isOwn: false,
      teamName: 'Lag Kometerna',
    },
    {
      slot: 's6',
      sport: 'BASKETBALL',
      name: 'Basketarenan',
      activeNow: 29,
      activeToday: 215,
      totalPoints: 10400,
      level: 'MANY',
      isOwn: false,
      teamName: 'Lag Dunkarna',
    },
    {
      slot: 's7',
      sport: 'TENNIS',
      name: 'Tenniscentret',
      activeNow: 16,
      activeToday: 140,
      totalPoints: 7800,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Serven',
    },
    {
      slot: 's8',
      sport: 'VOLLEYBALL',
      name: 'Volleybollarenan',
      activeNow: 18,
      activeToday: 155,
      totalPoints: 8100,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Smasharna',
    },
    {
      slot: 's9',
      sport: 'RUGBY',
      name: 'Rugbyplanen',
      activeNow: 14,
      activeToday: 110,
      totalPoints: 6400,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Tryckarna',
    },
    {
      slot: 's10',
      sport: 'SKIING',
      name: 'Skidstadion',
      activeNow: 25,
      activeToday: 180,
      totalPoints: 9200,
      level: 'SOME',
      isOwn: false,
      teamName: 'Lag Glidarna',
    },
    {
      slot: 's11',
      sport: 'GOLF',
      name: 'Golfbanan',
      // Ä1 k-anonymity validation on 2D map: values under threshold return strictly null
      activeNow: null,
      activeToday: null,
      totalPoints: 5900,
      level: 'CALM',
      isOwn: false,
      teamName: 'Lag Putten',
    },
    {
      slot: 's12',
      sport: 'SKATEBOARD',
      name: 'Skateparken',
      activeNow: 31,
      activeToday: 240,
      totalPoints: 11800,
      level: 'MANY',
      isOwn: false,
      teamName: 'Lag Kickflip',
    },
    {
      slot: 's13',
      sport: 'ROWING',
      name: 'Roddstadion',
      // Ä1 k-anonymity validation on 2D map: values under threshold return strictly null
      activeNow: null,
      activeToday: null,
      totalPoints: 5300,
      level: 'CALM',
      isOwn: false,
      teamName: 'Lag Årorna',
    },
  ],
};

const FOOTBALL_LEAGUE: ArenaLeagueResponseDto = {
  division: 'Division 3 Mellersta',
  sport: 'FOOTBALL',
  totalTeams: 12,
  ownTeam: {
    teamId: 'team_blixten_001',
    teamName: 'Lag Blixten',
    position: 3,
    pointsTotal: 1420,
    pointsToday: 450,
  },
  standings: [
    { position: 1, teamName: 'Lag Dribblarna', pointsTotal: 1680, isOwnTeam: false },
    { position: 2, teamName: 'Lag Kometerna', pointsTotal: 1540, isOwnTeam: false },
    { position: 3, teamName: 'Lag Blixten', pointsTotal: 1420, isOwnTeam: true },
    { position: 4, teamName: 'Lag Skotten', pointsTotal: 1310, isOwnTeam: false },
    { position: 5, teamName: 'Lag Målskyttarna', pointsTotal: 1200, isOwnTeam: false },
    { position: 6, teamName: 'Lag Passarna', pointsTotal: 1110, isOwnTeam: false },
    { position: 7, teamName: 'Lag Vinnarna', pointsTotal: 1040, isOwnTeam: false },
    { position: 8, teamName: 'Lag Kämpaglöd', pointsTotal: 960, isOwnTeam: false },
    { position: 9, teamName: 'Lag Framåt', pointsTotal: 890, isOwnTeam: false },
    { position: 10, teamName: 'Lag Skruven', pointsTotal: 820, isOwnTeam: false },
    { position: 11, teamName: 'Lag Ribban', pointsTotal: 750, isOwnTeam: false },
    { position: 12, teamName: 'Lag Måltjuven', pointsTotal: 680, isOwnTeam: false },
  ],
};

/**
 * Division 3 Mellersta League Standings mock.
 * Team names are strictly filtered and masked without age codes or school names (Ä3).
 */
export const MOCK_LEAGUE_STANDINGS: Partial<Record<SportType, ArenaLeagueResponseDto>> = {
  FOOTBALL: FOOTBALL_LEAGUE,
  FLOORBALL: {
    division: 'Division 3 Norra',
    sport: 'FLOORBALL',
    totalTeams: 10,
    ownTeam: {
      teamId: 'team_blixten_001',
      teamName: 'Lag Blixten',
      position: 4,
      pointsTotal: 1180,
      pointsToday: 120,
    },
    standings: [
      { position: 1, teamName: 'Lag Rakbanan', pointsTotal: 1520, isOwnTeam: false },
      { position: 2, teamName: 'Lag Vinklarna', pointsTotal: 1390, isOwnTeam: false },
      { position: 3, teamName: 'Lag Dragskottet', pointsTotal: 1260, isOwnTeam: false },
      { position: 4, teamName: 'Lag Blixten', pointsTotal: 1180, isOwnTeam: true },
      { position: 5, teamName: 'Lag Klubbspetsen', pointsTotal: 1050, isOwnTeam: false },
    ],
  },
  ICE_HOCKEY: {
    division: 'Division 3 Östra',
    sport: 'ICE_HOCKEY',
    totalTeams: 8,
    ownTeam: {
      teamId: 'team_blixten_001',
      teamName: 'Lag Blixten',
      position: 5,
      pointsTotal: 950,
      pointsToday: 0,
    },
    standings: [
      { position: 1, teamName: 'Lag Isbrytarna', pointsTotal: 1410, isOwnTeam: false },
      { position: 2, teamName: 'Lag Puckarna', pointsTotal: 1290, isOwnTeam: false },
      { position: 3, teamName: 'Lag Skridskon', pointsTotal: 1120, isOwnTeam: false },
      { position: 4, teamName: 'Lag Slagskottet', pointsTotal: 1010, isOwnTeam: false },
      { position: 5, teamName: 'Lag Blixten', pointsTotal: 950, isOwnTeam: true },
    ],
  },
  HANDBALL: {
    division: 'Division 3 Södra',
    sport: 'HANDBALL',
    totalTeams: 8,
    ownTeam: {
      teamId: 'team_blixten_001',
      teamName: 'Lag Blixten',
      position: 2,
      pointsTotal: 1340,
      pointsToday: 80,
    },
    standings: [
      { position: 1, teamName: 'Lag Hoppet', pointsTotal: 1450, isOwnTeam: false },
      { position: 2, teamName: 'Lag Blixten', pointsTotal: 1340, isOwnTeam: true },
      { position: 3, teamName: 'Lag Kontringen', pointsTotal: 1210, isOwnTeam: false },
      { position: 4, teamName: 'Lag Kastarna', pointsTotal: 1090, isOwnTeam: false },
    ],
  },
  ATHLETICS: {
    division: 'Allmänfys & Cirkelträning',
    sport: 'ATHLETICS',
    totalTeams: 12,
    ownTeam: {
      teamId: 'team_blixten_001',
      teamName: 'Lag Blixten',
      position: 3,
      pointsTotal: 1220,
      pointsToday: 60,
    },
    standings: [
      { position: 1, teamName: 'Lag Kometerna', pointsTotal: 1580, isOwnTeam: false },
      { position: 2, teamName: 'Lag Spurtarna', pointsTotal: 1410, isOwnTeam: false },
      { position: 3, teamName: 'Lag Blixten', pointsTotal: 1220, isOwnTeam: true },
      { position: 4, teamName: 'Lag Styrkan', pointsTotal: 1150, isOwnTeam: false },
    ],
  },
};

/**
 * 5 Predefined ambient runner particles for client-side ambient animation (Ä3).
 */
export const MOCK_AMBIENT_RUNNERS: AmbientRunnerDto[] = [
  { id: 'runner_1', pathId: 'path_a_torget', t: 0.15, speed: 22, color: '#FF6B35', direction: 1 },
  { id: 'runner_2', pathId: 'path_a_torget', t: 0.65, speed: 18, color: '#FFB800', direction: 1 },
  { id: 'runner_3', pathId: 'path_b_football', t: 0.40, speed: 28, color: '#3DAA6B', direction: 1 },
  { id: 'runner_4', pathId: 'path_c_floorball', t: 0.80, speed: 25, color: '#3A86C8', direction: -1 },
  { id: 'runner_5', pathId: 'path_d_athletics', t: 0.30, speed: 20, color: '#FF6B35', direction: 1 },
];

export function getMockLeagueForSport(sport: SportType): ArenaLeagueResponseDto {
  return MOCK_LEAGUE_STANDINGS[sport] ?? FOOTBALL_LEAGUE;
}

export function getMockFieldZones(sport?: SportType): ArenaFieldZoneDto[] {
  if (!sport || sport === 'FOOTBALL') {
    return FIELD_ZONES_FOOTBALL;
  }
  return FIELD_ZONES_FOOTBALL.map((z) => ({
    ...z,
    sport,
  }));
}

/**
 * Adapter function that maps API response `VillageView` (from GET /village)
 * to `VillageOverviewResponseDto` consumed by `VillageMapView` (F7).
 */
export function adaptVillageViewToOverview(view: VillageView): VillageOverviewResponseDto {
  const arenas: ArenaSummaryDto[] = view.sports.flatMap((s, sIdx) => {
    const sportType = s.sport as SportType;
    const isOwnSport = view.ownArena ? view.ownArena.sport === s.sport : false;
    const isCalm = s.level === 'CALM';

    if (s.arenas && s.arenas.length > 0) {
      return s.arenas.map((a, aIdx) => ({
        slot: a.slot || `s_${sIdx}_${aIdx}`,
        sport: sportType,
        name: a.name,
        activeNow: isCalm ? null : 18,
        activeToday: isCalm ? null : 140,
        totalPoints: 6000 + (sIdx * 1500),
        level: s.level,
        isOwn: isOwnSport,
        teamName: a.name,
      }));
    }

    return [
      {
        slot: `s_${sIdx}`,
        sport: sportType,
        name: s.sport,
        activeNow: isCalm ? null : 15,
        activeToday: isCalm ? null : 110,
        totalPoints: 5000 + (sIdx * 1200),
        level: s.level,
        isOwn: isOwnSport,
      },
    ];
  });

  return {
    generatedAt: view.generatedAt,
    ownArena: view.ownArena
      ? {
          sport: view.ownArena.sport as SportType,
          name: view.ownArena.name,
          teamName: view.ownArena.name,
          optedIn: view.ownArena.optedIn,
        }
      : null,
    arenas: arenas.length > 0 ? arenas : MOCK_VILLAGE_OVERVIEW.arenas,
  };
}
