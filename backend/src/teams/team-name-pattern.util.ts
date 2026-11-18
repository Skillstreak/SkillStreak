/**
 * Deterministic pattern filter for team names (checkTeamNamePattern).
 *
 * Implements Krav K1 and K3 from Juridik:
 * - 2026-11-17-juridisk-kontroll-village-namnfilter-och-servertak.md (Krav K1)
 * - 2026-10-18-spec-lagnamnsskydd-v3.md (Del A: Mönsterfilter)
 * - ADR-0009 and ADR-0039
 *
 * Checks:
 * 1. Invisible characters (zero-width spaces and formatting markers).
 * 2. Mixed scripts (e.g. Cyrillic or Greek mixed with Latin).
 * 3. Ålders- och könskoder samt födelseår (Krav K1):
 *    - P15, p15, F13, P-15, F 14, P_12
 *    - HJ18, DJ17, Flickor 13, Pojkar 15, U16, J18
 *    - 4-digit birth years (1990-2035) like 2015, 1999, 2024
 *    - Short years and suffix forms like '15, 15:orna, 08:or, 12:arna
 * 4. Links and URLs.
 * 5. E-post and domain patterns.
 * 6. Social media accounts and handles.
 * 7. Siffror & sifferord (max 2 digits total; max 2 number words).
 * 8. Character repetition (>3 identical characters in a row).
 * 9. Disallowed characters (only letters, numbers, spaces, hyphens, apostrophes).
 */

import { TeamNameRejectedByFilterException } from '../common/errors/exceptions';

export type TeamNamePatternReason =
  | 'invisible'
  | 'length'
  | 'repeat'
  | 'mixed_scripts'
  | 'disallowed_characters'
  | 'digits'
  | 'age_year_code'
  | 'email'
  | 'link'
  | 'account';

export interface TeamNamePatternCheckResult {
  ok: boolean;
  reason?: TeamNamePatternReason;
}

export interface TeamNamePatternOptions {
  minLength?: number;
  maxLength?: number;
}

const INVISIBLE_CHARS_REGEX = /[\u200B-\u200F\u2060\uFEFF]/;

const MIXED_SCRIPTS_CYRILLIC_GREEK = /[\u0400-\u04FF\u0370-\u03FF\u0600-\u06FF]/;
const LATIN_SCRIPT = /[a-zA-Z\u00C0-\u024F]/;

const DISALLOWED_CHARS_REGEX = /[^\p{L}\p{Nd}\s\-_'’]/u;

// Samma tecken fler än 3 gånger i rad (> 3 i följd => 4 eller fler)
const CHAR_REPEAT_REGEX = /(.)\1{3,}/u;

const UNICODE_DIGIT_REGEX = /\p{Nd}/gu;

const NUMBER_WORDS_REGEX =
  /(?<![\p{L}\p{Nd}])(noll|nolla|ett|en|två|tva|tre|fyra|fem|sex|sju|åtta|atta|nio|tio|elva|tolv)(?![\p{L}\p{Nd}])/giu;

// Krav K1: Idrottsliga ålders- och könskoder samt födelseår
const AGE_GENDER_CODE_REGEX =
  /(?<![\p{L}\p{Nd}])[PFpf]\s*[-_]?\s*\d{1,2}(?![\p{L}\p{Nd}])/u;

const JUNIOR_YOUTH_CODE_REGEX =
  /(?<![\p{L}\p{Nd}])(HJ|DJ|P|F|Flickor|Pojkar|U|J|Junior|Senior|Ungdom)\s*[-_]?\s*\d{1,2}(?![\p{L}\p{Nd}])/iu;

const FOUR_DIGIT_YEAR_REGEX =
  /(?<![\p{L}\p{Nd}])(199\d|20[0-3]\d)(?![\p{L}\p{Nd}])/u;

const SHORT_YEAR_SUFFIX_REGEX =
  /(?<![\p{L}\p{Nd}])['’]?\d{2}:?(orna|arna|or|ar)(?![\p{L}\p{Nd}])/iu;

const SHORT_YEAR_APOSTROPHE_REGEX =
  /(?<![\p{L}\p{Nd}])['’]\d{2}(?![\p{L}\p{Nd}])/u;

// Länkar
const LINK_PATTERNS = [
  /\b(https?|ftp):\/\//iu,
  /\bwww\./iu,
  /\b\w+\.(se|com|net|org|io|gg|me|app)\b/iu,
  /\bt\.me\b/iu,
];

// E-post och domäner
const EMAIL_PATTERNS = [
  /@/i,
  /(?<![\p{L}\p{Nd}])snabel-?a(?![\p{L}\p{Nd}])/iu,
  /(?<![\p{L}\p{Nd}])at\s+(gmail|hotmail|yahoo|outlook|icloud)(?![\p{L}\p{Nd}])/iu,
  /\bpunkt\s*(se|com|net|org|io|nu)\b/iu,
  /\.(se|com|net|org|io|nu)\b/iu,
];

// Sociala medier och konton
const ACCOUNT_PATTERNS_WORD_BOUNDARY = [
  /(?<![\p{L}\p{Nd}])(snap|insta|kik|tiktok|discord|whatsapp|telegram|dm|add me|lägg till|följ mig)(?![\p{L}\p{Nd}])/iu,
];

const ACCOUNT_PATTERNS_SUBSTRING = [
  /snapchat/iu,
  /instagram/iu,
  /tiktok/iu,
  /discord/iu,
  /whatsapp/iu,
  /telegram/iu,
];

/**
 * Checks a candidate team name against deterministic moderation and privacy patterns.
 */
export function checkTeamNamePattern(
  rawName: string,
  options?: TeamNamePatternOptions,
): TeamNamePatternCheckResult {
  if (INVISIBLE_CHARS_REGEX.test(rawName)) {
    return { ok: false, reason: 'invisible' };
  }

  const normalized = rawName.normalize('NFKC').trim();

  const minLength = options?.minLength ?? 1;
  const maxLength = options?.maxLength ?? 60;

  if (normalized.length < minLength || normalized.length > maxLength) {
    return { ok: false, reason: 'length' };
  }

  // Mixed scripts check (e.g. Cyrillic + Latin)
  if (
    LATIN_SCRIPT.test(normalized) &&
    MIXED_SCRIPTS_CYRILLIC_GREEK.test(normalized)
  ) {
    return { ok: false, reason: 'mixed_scripts' };
  }

  // Krav K1: Ålders- och könskoder samt födelseår (prioriteras före teckenkontroll)
  if (
    AGE_GENDER_CODE_REGEX.test(normalized) ||
    JUNIOR_YOUTH_CODE_REGEX.test(normalized) ||
    FOUR_DIGIT_YEAR_REGEX.test(normalized) ||
    SHORT_YEAR_SUFFIX_REGEX.test(normalized) ||
    SHORT_YEAR_APOSTROPHE_REGEX.test(normalized)
  ) {
    return { ok: false, reason: 'age_year_code' };
  }

  // E-post (snabel-a eller tydlig mejladress prioriteras före länkar)
  if (
    /@/.test(normalized) ||
    /(?<![\p{L}\p{Nd}])snabel-?a(?![\p{L}\p{Nd}])/iu.test(normalized)
  ) {
    return { ok: false, reason: 'email' };
  }

  // Länkar
  if (LINK_PATTERNS.some((p) => p.test(normalized))) {
    return { ok: false, reason: 'link' };
  }

  // E-post (övriga domäner och uttryck)
  if (EMAIL_PATTERNS.some((p) => p.test(normalized))) {
    return { ok: false, reason: 'email' };
  }

  // Konton
  if (ACCOUNT_PATTERNS_SUBSTRING.some((p) => p.test(normalized))) {
    return { ok: false, reason: 'account' };
  }
  if (ACCOUNT_PATTERNS_WORD_BOUNDARY.some((p) => p.test(normalized))) {
    return { ok: false, reason: 'account' };
  }

  // Digits count (max 2 digits total)
  const digitsMatch = normalized.match(UNICODE_DIGIT_REGEX);
  if (digitsMatch && digitsMatch.length > 2) {
    return { ok: false, reason: 'digits' };
  }

  // Written number words (max 2)
  const numberWordsMatch = normalized.match(NUMBER_WORDS_REGEX);
  if (numberWordsMatch && numberWordsMatch.length >= 3) {
    return { ok: false, reason: 'digits' };
  }

  // Character repetition (>3 in a row)
  if (CHAR_REPEAT_REGEX.test(normalized)) {
    return { ok: false, reason: 'repeat' };
  }

  // Disallowed characters
  if (DISALLOWED_CHARS_REGEX.test(normalized)) {
    return { ok: false, reason: 'disallowed_characters' };
  }

  return { ok: true };
}

/**
 * Asserts that a team name passes pattern checks; throws 422 if not.
 */
export function assertValidTeamName(
  name: string,
  options?: TeamNamePatternOptions,
): void {
  const result = checkTeamNamePattern(name, options);
  if (!result.ok) {
    throw new TeamNameRejectedByFilterException(undefined, result.reason);
  }
}
