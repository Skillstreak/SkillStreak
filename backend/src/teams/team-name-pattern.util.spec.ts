import {
  assertValidTeamName,
  checkTeamNamePattern,
} from './team-name-pattern.util';
import { TeamNameRejectedByFilterException } from '../common/errors/exceptions';

describe('checkTeamNamePattern (Krav K1 & ADR-0039)', () => {
  describe('Krav K1: Ålders- och könskoder samt födelseår', () => {
    const ageAndCohortNames = [
      'Ackers P15',
      'Täby F13',
      'P-15',
      'p15',
      'F 14',
      'P_12',
      'F-13',
      'HJ18',
      'DJ17',
      'Flickor 13',
      'Flickor13',
      'Pojkar 15',
      'Pojkar-15',
      'U16',
      'U-16',
      'J18',
      'J 18',
      'Falkarna 2015',
      'AIK 2024',
      '1999 Hjältarna',
      '15:orna',
      '15orna',
      "'15",
      '’15',
      '08:or',
      '08or',
      '12:arna',
      'Junior 18',
      'Senior 15',
    ];

    for (const name of ageAndCohortNames) {
      it(`rejects age/cohort name "${name}" with reason age_year_code`, () => {
        const result = checkTeamNamePattern(name);
        expect(result.ok).toBe(false);
        expect(result.reason).toBe('age_year_code');
      });
    }
  });

  describe('Godkända namn (ska passera filtret)', () => {
    const validNames = [
      'Snabba Falkarna',
      'Blåa Blixten',
      'Gyllene Drakarna',
      'Modiga Lodjuren',
      'Blixtarna',
      'Tigrarna',
      'Innebandyhjältarna',
      'Lag 7',
      'Snabba Falkarna 02',
      'Örnarna',
      'Vilda Vargarna',
      'Skogsstjärnorna',
    ];

    for (const name of validNames) {
      it(`allows approved name "${name}"`, () => {
        const result = checkTeamNamePattern(name);
        expect(result.ok).toBe(true);
        expect(result.reason).toBeUndefined();
      });
    }
  });

  describe('Siffergräns (max 2 siffror)', () => {
    it('rejects names with more than 2 digits', () => {
      expect(checkTeamNamePattern('Lag 123')).toEqual({
        ok: false,
        reason: 'digits',
      });
      expect(checkTeamNamePattern('Falkarna 4 8 2 1')).toEqual({
        ok: false,
        reason: 'digits',
      });
    });

    it('rejects names with 3 or more written number words', () => {
      expect(checkTeamNamePattern('ett två tre')).toEqual({
        ok: false,
        reason: 'digits',
      });
    });

    it('allows names with up to 2 digits', () => {
      expect(checkTeamNamePattern('Lag 7').ok).toBe(true);
      expect(checkTeamNamePattern('Lag 02').ok).toBe(true);
    });
  });

  describe('E-post, länkar och sociala medier', () => {
    it('rejects email addresses and disguised email', () => {
      expect(checkTeamNamePattern('lag@test.se')).toEqual({
        ok: false,
        reason: 'email',
      });
      expect(checkTeamNamePattern('lag snabel-a test.se')).toEqual({
        ok: false,
        reason: 'email',
      });
    });

    it('rejects URLs and link patterns', () => {
      expect(checkTeamNamePattern('https://lag.se')).toEqual({
        ok: false,
        reason: 'link',
      });
      expect(checkTeamNamePattern('www.skillstreak.xyz')).toEqual({
        ok: false,
        reason: 'link',
      });
      expect(checkTeamNamePattern('t.me/mittlag')).toEqual({
        ok: false,
        reason: 'link',
      });
    });

    it('rejects social media handles and invitations', () => {
      expect(checkTeamNamePattern('följ tiktok')).toEqual({
        ok: false,
        reason: 'account',
      });
      expect(checkTeamNamePattern('snap linus')).toEqual({
        ok: false,
        reason: 'account',
      });
      expect(checkTeamNamePattern('add me discord')).toEqual({
        ok: false,
        reason: 'account',
      });
    });
  });

  describe('Tecken, formatering och scriptregler', () => {
    it('rejects invisible characters', () => {
      expect(checkTeamNamePattern('Lag\u200Bett')).toEqual({
        ok: false,
        reason: 'invisible',
      });
    });

    it('rejects repeated characters (>3 in a row)', () => {
      expect(checkTeamNamePattern('Falkaaaarna')).toEqual({
        ok: false,
        reason: 'repeat',
      });
    });

    it('rejects mixed scripts (Latin + Cyrillic)', () => {
      // 'а' is Cyrillic small letter a (U+0430)
      expect(checkTeamNamePattern('Lаg Falkarna')).toEqual({
        ok: false,
        reason: 'mixed_scripts',
      });
    });

    it('rejects disallowed characters like HTML/script tags and symbols', () => {
      expect(checkTeamNamePattern('<script>')).toEqual({
        ok: false,
        reason: 'disallowed_characters',
      });
      expect(checkTeamNamePattern('Lag #1')).toEqual({
        ok: false,
        reason: 'disallowed_characters',
      });
    });
  });

  describe('assertValidTeamName', () => {
    it('throws TeamNameRejectedByFilterException on rejected names with reason', () => {
      try {
        assertValidTeamName('Ackers P15');
        throw new Error('should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(TeamNameRejectedByFilterException);
        expect((err as TeamNameRejectedByFilterException).reason).toBe(
          'age_year_code',
        );
      }
    });

    it('does not throw on valid names', () => {
      expect(() => assertValidTeamName('Snabba Falkarna')).not.toThrow();
    });
  });
});
