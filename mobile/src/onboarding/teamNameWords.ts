/**
 * Kurerad ordkatalog för den officiella namnbyggaren i SkillStreak.
 *
 * Uppfyller strikta barnskyddskrav (Krav K1 & K2 i Juridiks kontroll 2026-11-17):
 * - Inga personnamn
 * - Inga geografiska platser, orter eller klubbnamn
 * - Inga ålderskoder, födelseår eller siffror
 * - Fullständigt kompatibel med backendens godkända ordlista (APPROVED_ADJECTIVES & APPROVED_NOUNS)
 */

export const TEAM_NAME_ADJECTIVES = [
  'Snabba',
  'Modiga',
  'Gyllene',
  'Smarta',
  'Vilda',
  'Grymma',
  'Tuffa',
  'Starka',
  'Fina',
  'Blåa',
  'Röda',
  'Gröna',
  'Vita',
  'Svarta',
  'Gula',
  'Roliga',
  'Glada',
  'Hoppande',
] as const;

export const TEAM_NAME_NOUNS = [
  'Falkarna',
  'Drakarna',
  'Lodjuren',
  'Björnarna',
  'Blixtarna',
  'Blixten',
  'Tigrarna',
  'Vargarna',
  'Örnarna',
  'Hararna',
  'Lejonen',
  'Älgarna',
  'Rävarna',
  'Hjältarna',
  'Stjärnorna',
  'Innebandyhjältarna',
  'Skogsstjärnorna',
  'Bollkonstnärerna',
  'Klubbhjältarna',
  'Arenakompisarna',
] as const;

export interface GeneratedTeamName {
  adjective: string;
  noun: string;
  fullName: string;
}

/**
 * Slumpar ett garanterat tryggt och godkänt lagnamn från den officiella katalogen.
 */
export function generateRandomTeamName(): GeneratedTeamName {
  const adjective =
    TEAM_NAME_ADJECTIVES[Math.floor(Math.random() * TEAM_NAME_ADJECTIVES.length)];
  const noun =
    TEAM_NAME_NOUNS[Math.floor(Math.random() * TEAM_NAME_NOUNS.length)];
  return {
    adjective,
    noun,
    fullName: `${adjective} ${noun}`,
  };
}
