import {
  ArenaFieldZoneDto,
  ArenaMapNode,
  MapCoordinatePoint,
  SplinePathDefinition,
} from '../villageTypes';

/**
 * 2D Canvas dimensions for Skillstreak Village (I-004 v4).
 * A generous 2400x1600 px virtual canvas accommodating all 5 sports arenas,
 * VM-Guld Torget, street splines, and future expansion (e.g. VIP-läktaren I-008).
 */
export const CANVAS_WIDTH = 2400;
export const CANVAS_HEIGHT = 1600;

export const VIEWPORT_CONFIG = {
  canvasWidth: CANVAS_WIDTH,
  canvasHeight: CANVAS_HEIGHT,
  minScale: 0.35,
  defaultScale: 0.65,
  maxScale: 1.40,
  focusScale: 1.05,
  deceleration: 0.992,
  maxOverdrag: 45,
} as const;

/**
 * VM-Guld Torget - The golden heart of the village.
 */
export const VM_TORGET_NODE: ArenaMapNode = {
  id: 'vm-torget',
  name: 'VM-Guld Torget',
  sport: 'ATHLETICS',
  x: 1040,
  y: 640,
  width: 320,
  height: 320,
  anchor: { x: 1200, y: 800 },
  primaryColor: '#FFB800',
  lineColor: '#FFFFFF',
  role: 'Byns hjärta, guldtrofé',
};

/**
 * The primary sports arenas positioned around the village landscape.
 * Includes all 10 sports arenas with transparent Retina mascots plus the football home arena.
 * Exact coordinates and dimensions mapped across the 2400x1600 px canvas.
 */
export const ARENA_NODES: ArenaMapNode[] = [
  {
    id: 'football',
    name: 'Fotbollsarenan',
    sport: 'FOOTBALL',
    mascotKey: 'football',
    x: 1380,
    y: 420,
    width: 460,
    height: 300,
    anchor: { x: 1610, y: 570 },
    primaryColor: '#2E8B57', // Grass green
    lineColor: '#FFFFFF',
    role: 'Pilotarena, DITT LAG',
  },
  {
    id: 'floorball',
    name: 'Innebandyhallen',
    sport: 'FLOORBALL',
    mascotKey: 'floorball',
    x: 520,
    y: 460,
    width: 420,
    height: 280,
    anchor: { x: 730, y: 600 },
    primaryColor: '#3A86C8', // Floorball blue court
    lineColor: '#AEE2FF',
    role: 'Arena för innebandy',
  },
  {
    id: 'hockey',
    name: 'Ishockeyrinken',
    sport: 'ICE_HOCKEY',
    mascotKey: 'ice_hockey',
    x: 520,
    y: 920,
    width: 420,
    height: 280,
    anchor: { x: 730, y: 1060 },
    primaryColor: '#89CFF0', // Ice blue rink
    lineColor: '#E0F4FF',
    role: 'Arena för hockey',
  },
  {
    id: 'basketball',
    name: 'Basketarenan',
    sport: 'BASKETBALL',
    mascotKey: 'basketball',
    x: 1400,
    y: 920,
    width: 420,
    height: 280,
    anchor: { x: 1610, y: 1060 },
    primaryColor: '#E67E22', // Orange court
    lineColor: '#FAD7A0',
    role: 'Arena för basket',
  },
  {
    id: 'tennis',
    name: 'Tenniscentret',
    sport: 'TENNIS',
    mascotKey: 'tennis',
    x: 1900,
    y: 420,
    width: 420,
    height: 280,
    anchor: { x: 2110, y: 560 },
    primaryColor: '#27AE60', // Tennis clay/green
    lineColor: '#D5F5E3',
    role: 'Arena för tennis',
  },
  {
    id: 'volleyball',
    name: 'Volleybollarenan',
    sport: 'VOLLEYBALL',
    mascotKey: 'volleyball',
    x: 1900,
    y: 920,
    width: 420,
    height: 280,
    anchor: { x: 2110, y: 1060 },
    primaryColor: '#F39C12', // Warm amber court
    lineColor: '#FDEBD0',
    role: 'Arena för volleyboll',
  },
  {
    id: 'rugby',
    name: 'Rugbyplanen',
    sport: 'RUGBY',
    mascotKey: 'rugby',
    x: 990,
    y: 140,
    width: 420,
    height: 280,
    anchor: { x: 1200, y: 280 },
    primaryColor: '#784212', // Earthy pitch
    lineColor: '#EDBB99',
    role: 'Arena för rugby',
  },
  {
    id: 'skiing',
    name: 'Skidstadion',
    sport: 'SKIING',
    mascotKey: 'skiing',
    x: 60,
    y: 140,
    width: 400,
    height: 270,
    anchor: { x: 260, y: 275 },
    primaryColor: '#5DADE2', // Snow & frost blue
    lineColor: '#EBF5FB',
    role: 'Stadion för skidor',
  },
  {
    id: 'golf',
    name: 'Golfbanan',
    sport: 'GOLF',
    mascotKey: 'golf',
    x: 60,
    y: 530,
    width: 400,
    height: 270,
    anchor: { x: 260, y: 665 },
    primaryColor: '#1E8449', // Fairway green
    lineColor: '#ABEBC6',
    role: 'Bana för golf',
  },
  {
    id: 'skateboard',
    name: 'Skateparken',
    sport: 'SKATEBOARD',
    mascotKey: 'skateboard',
    x: 60,
    y: 920,
    width: 400,
    height: 280,
    anchor: { x: 260, y: 1060 },
    primaryColor: '#566573', // Concrete asphalt
    lineColor: '#D5D8DC',
    role: 'Park för skateboard',
  },
  {
    id: 'rowing',
    name: 'Roddstadion',
    sport: 'ROWING',
    mascotKey: 'rowing',
    x: 990,
    y: 1220,
    width: 420,
    height: 280,
    anchor: { x: 1200, y: 1360 },
    primaryColor: '#2980B9', // Water lake blue
    lineColor: '#A9CCE3',
    role: 'Stadion för rodd & vatten',
  },
];

/**
 * 6 Interactive Exercise Zones on the Football Pitch (Screen 3).
 * Defined proportionally across the playing surface with linked micro-drills.
 */
export const FIELD_ZONES_FOOTBALL: ArenaFieldZoneDto[] = [
  {
    id: 1,
    name: 'Zon 1: Finter & Slalom',
    sport: 'FOOTBALL',
    relativeX: 0.04,
    relativeY: 0.08,
    relativeWidth: 0.44,
    relativeHeight: 0.24,
    drillId: 'fotboll_slalom_sulvandning_v1',
    drillTitle: 'Slalom & Sulvändning med Plastflaskor',
    description: 'Träna snabba riktningsförändringar och sulkontroll med 3 plastflaskor som koner.',
    accentColor: '#FF6B35',
  },
  {
    id: 2,
    name: 'Zon 2: Passningstriangel',
    sport: 'FOOTBALL',
    relativeX: 0.52,
    relativeY: 0.08,
    relativeWidth: 0.44,
    relativeHeight: 0.24,
    drillId: 'fotboll_sockboll_jonglering_v1',
    drillTitle: 'Sockbolls-jonglering & Förstatouch',
    description: 'Träna bolltempo, dämpning och koordination med en mjuk hemmagjord sockboll.',
    accentColor: '#FFB800',
  },
  {
    id: 3,
    name: 'Zon 3: Avslut & Skott',
    sport: 'FOOTBALL',
    relativeX: 0.20,
    relativeY: 0.36,
    relativeWidth: 0.60,
    relativeHeight: 0.18,
    drillId: 'fotboll_prickskytte_tvattkorg_v1',
    drillTitle: 'Prickskytte & Vändning mot Tvättkorg',
    description: 'Träna precision och bollträff mot en mjuk tvättkorg eller soffkudde.',
    accentColor: '#3DAA6B',
  },
  {
    id: 4,
    name: 'Zon 4: Målvakt & Reflexer',
    sport: 'FOOTBALL',
    relativeX: 0.25,
    relativeY: 0.82,
    relativeWidth: 0.50,
    relativeHeight: 0.14,
    drillId: 'fys_bjorngang_krabbgang_v1',
    drillTitle: 'Björngång & Krabbgång i Vardagsrummet',
    description: 'Träna bålstyrka, handledsstabilitet och explosivitet på golvet.',
    accentColor: '#4AA3DF',
  },
  {
    id: 5,
    name: 'Zon 5: Frisparkar precision',
    sport: 'FOOTBALL',
    relativeX: 0.04,
    relativeY: 0.58,
    relativeWidth: 0.44,
    relativeHeight: 0.24,
    drillId: 'fys_tallrik_bergsklattrare_v1',
    drillTitle: 'Papperstallriks-glidare & Bergsklättrare',
    description: 'Halkfria glidövningar med papperstallrikar för ben- och magstyrka.',
    accentColor: '#9B5DE5',
  },
  {
    id: 6,
    name: 'Zon 6: Knäkontroll & Fys',
    sport: 'FOOTBALL',
    relativeX: 0.52,
    relativeY: 0.58,
    relativeWidth: 0.44,
    relativeHeight: 0.24,
    drillId: 'fys_skridskohopp_handduk_v1',
    drillTitle: 'Skridskohopp över Mjuk Handduk',
    description: 'Skadeförebyggande sidohopp med mjuk landning och stabil knäkontroll.',
    accentColor: '#E5446D',
  },
];

/**
 * 6 Predefined Street Spline Paths for Client-Side Ambient Runners (Ä3).
 * Connecting VM-Guld Torget to each arena across cobblestone avenues.
 */
export const AMBIENT_RUNNER_PATHS: SplinePathDefinition[] = [
  {
    id: 'path_a_torget',
    name: 'Path A: Torget Runt',
    length: 820,
    points: [
      { x: 1040, y: 700 },
      { x: 1200, y: 640 },
      { x: 1360, y: 700 },
      { x: 1360, y: 900 },
      { x: 1200, y: 960 },
      { x: 1040, y: 900 },
    ],
  },
  {
    id: 'path_b_football',
    name: 'Path B: Fotbollsstråket',
    length: 640,
    points: [
      { x: 1280, y: 740 },
      { x: 1380, y: 620 },
      { x: 1480, y: 560 },
      { x: 1620, y: 580 },
    ],
  },
  {
    id: 'path_c_floorball',
    name: 'Path C: Innebandypromenaden',
    length: 580,
    points: [
      { x: 1100, y: 760 },
      { x: 960, y: 720 },
      { x: 840, y: 640 },
      { x: 730, y: 600 },
    ],
  },
  {
    id: 'path_d_athletics',
    name: 'Path D: Friidrottsringen',
    length: 920,
    points: [
      { x: 1360, y: 800 },
      { x: 1560, y: 820 },
      { x: 1780, y: 840 },
      { x: 2050, y: 880 },
    ],
  },
  {
    id: 'path_e_hockey',
    name: 'Path E: Hockeyboulevarden',
    length: 700,
    points: [
      { x: 1120, y: 860 },
      { x: 980, y: 940 },
      { x: 860, y: 1040 },
      { x: 760, y: 1125 },
    ],
  },
  {
    id: 'path_f_handball',
    name: 'Path F: Handbollsgränden',
    length: 460,
    points: [
      { x: 1240, y: 880 },
      { x: 1320, y: 980 },
      { x: 1400, y: 1080 },
      { x: 1490, y: 1180 },
    ],
  },
];

/**
 * Calculates camera translation (translateX, translateY) to center a target point
 * on a screen of width W and height H at a given zoom scale S.
 */
export function getCenterTranslation(
  target: MapCoordinatePoint,
  screenWidth: number,
  screenHeight: number,
  scale: number
): MapCoordinatePoint {
  return {
    x: screenWidth / 2 - target.x * scale,
    y: screenHeight / 2 - target.y * scale,
  };
}

/**
 * Calculates dynamic clamping bounds for panning at a given zoom scale S.
 */
export function getPanBounds(
  screenWidth: number,
  screenHeight: number,
  scale: number,
  canvasWidth: number = CANVAS_WIDTH,
  canvasHeight: number = CANVAS_HEIGHT
) {
  const minX = screenWidth - canvasWidth * scale;
  const minY = screenHeight - canvasHeight * scale;
  return {
    minX: Math.min(0, minX),
    maxX: 0,
    minY: Math.min(0, minY),
    maxY: 0,
  };
}
