/**
 * Secure external team name masking (displayTeamNameFor).
 *
 * Implements Krav K3 from Juridik:
 * - 2026-11-17-juridisk-kontroll-village-namnfilter-och-servertak.md (Krav K3)
 * - 2026-10-18-spec-lagnamnsskydd-v3.md (Del D1)
 *
 * Principles:
 * 1. Own team (viewerTeamId === team.id): always sees its own chosen name.
 * 2. External teams in Village:
 *    - If the name is from the official name builder AND not hidden: show name.
 *    - If the name is free text / not from name builder / hidden: mask with a neutral
 *      fictional name based on sport/mascot (e.g. "Bollkonstnärerna", "Klubbhjältarna")
 *      or the fallback "Arenakompisarna".
 * 3. External teams in general context (match, leaderboards):
 *    - If nameStatus === 'hidden': mask with "Motståndarlaget".
 *    - Otherwise show name.
 */

export enum TeamNameStatus {
  OK = 'ok',
  HIDDEN = 'hidden',
  RENAMED_BY_STAFF = 'renamed_by_staff',
}

export interface DisplayTeamInput {
  id: string;
  name: string;
  nameStatus?: TeamNameStatus | string;
  isNameBuilder?: boolean;
  mascot?: string | null;
  sport?: string | null;
}

export interface DisplayTeamNameOptions {
  context?: 'village' | 'match' | 'general';
  fallbackName?: string;
}

/**
 * Approved Name Builder vocabulary (Adjektiv + Substantiv/Djur).
 * Used to verify if a team name originated from the official name builder.
 */
const APPROVED_ADJECTIVES = new Set([
  'snabba',
  'modiga',
  'gyllene',
  'smarta',
  'vilda',
  'grymma',
  'tuffa',
  'starka',
  'fina',
  'blåa',
  'blaa',
  'röda',
  'roda',
  'gröna',
  'grona',
  'vita',
  'svarta',
  'gula',
  'roliga',
  'glada',
  'hoppande',
]);

const APPROVED_NOUNS = new Set([
  'falkarna',
  'drakarna',
  'lodjuren',
  'björnarna',
  'bjornarna',
  'blixtarna',
  'blixten',
  'tigrarna',
  'vargarna',
  'örnarna',
  'ornarna',
  'hararna',
  'lejonen',
  'älgarna',
  'algarna',
  'rävarna',
  'ravarna',
  'hjältarna',
  'hjaltarna',
  'stjärnorna',
  'stjarnorna',
  'innebandyhjältarna',
  'skogsstjärnorna',
  'bollkonstnärerna',
  'klubbhjältarna',
  'arenakompisarna',
]);

/**
 * Checks if a name complies with the official name builder structure:
 * - Either "[Adjektiv] [Djur/Fantasifigur]" (e.g. "Snabba Falkarna")
 * - Or a single approved collective noun (e.g. "Blixtarna", "Tigrarna", "Innebandyhjältarna")
 */
export function isOfficialNameBuilderName(rawName: string): boolean {
  if (!rawName) return false;
  const parts = rawName
    .trim()
    .toLowerCase()
    .split(/\s+/);

  if (parts.length === 1) {
    return APPROVED_NOUNS.has(parts[0]);
  }

  if (parts.length === 2) {
    const [adj, noun] = parts;
    return APPROVED_ADJECTIVES.has(adj) && APPROVED_NOUNS.has(noun);
  }

  return false;
}

/**
 * Neutral fictional replacement names for external teams in Village
 * when masked for privacy.
 */
const SPORT_VILLAGE_FALLBACK_NAMES: Record<string, string> = {
  FLOORBALL: 'Klubbhjältarna',
  FOOTBALL: 'Bollkonstnärerna',
  ICE_HOCKEY: 'Puckhjältarna',
  BASKETBALL: 'Korgdribblarna',
  TENNIS: 'Racketmästarna',
  FITNESS: 'Arenastjärnorna',
  ALLMANFYS: 'Arenastjärnorna',
};

const DEFAULT_VILLAGE_FALLBACK = 'Arenakompisarna';
const DEFAULT_MATCH_FALLBACK = 'Motståndarlaget';

/**
 * Formats a team name for display to a specific viewer.
 *
 * @param viewerTeamId ID of the team viewing the name (null/undefined if unauthenticated or external)
 * @param team Team whose name is to be displayed
 * @param options Contextual options (e.g. { context: 'village' })
 */
export function displayTeamNameFor(
  viewerTeamId: string | null | undefined,
  team: DisplayTeamInput,
  options?: DisplayTeamNameOptions,
): string {
  // 1. Own team always sees their own chosen team name.
  if (viewerTeamId && viewerTeamId === team.id) {
    return team.name;
  }

  const isHidden = team.nameStatus === TeamNameStatus.HIDDEN || team.nameStatus === 'hidden';
  const isVillage = options?.context === 'village';

  // 2. Village context (Krav K3):
  if (isVillage) {
    if (isHidden) {
      return getVillageNeutralMask(team);
    }

    const isFromBuilder =
      team.isNameBuilder === true || isOfficialNameBuilderName(team.name);

    if (isFromBuilder) {
      return team.name;
    }

    // Free text or unmoderated non-builder name is masked for external viewers in Village
    return getVillageNeutralMask(team);
  }

  // 3. General context (match / leaderboard / feed):
  if (isHidden) {
    return options?.fallbackName || DEFAULT_MATCH_FALLBACK;
  }

  return team.name;
}

function getVillageNeutralMask(team: DisplayTeamInput): string {
  const sportKey = team.sport ? team.sport.toUpperCase() : '';
  if (sportKey && SPORT_VILLAGE_FALLBACK_NAMES[sportKey]) {
    return SPORT_VILLAGE_FALLBACK_NAMES[sportKey];
  }
  return DEFAULT_VILLAGE_FALLBACK;
}
