import {
  displayTeamNameFor,
  isOfficialNameBuilderName,
  TeamNameStatus,
} from './display-team-name.util';

describe('displayTeamNameFor (Krav K3 & ADR-0039)', () => {
  describe('Eget lag (viewerTeamId === team.id)', () => {
    it('always sees own name, even if name is free text or hidden', () => {
      const ownTeam = {
        id: 'team-own',
        name: 'Ackers P15',
        nameStatus: TeamNameStatus.HIDDEN,
        sport: 'FLOORBALL',
      };

      expect(displayTeamNameFor('team-own', ownTeam, { context: 'village' })).toBe(
        'Ackers P15',
      );
      expect(displayTeamNameFor('team-own', ownTeam, { context: 'match' })).toBe(
        'Ackers P15',
      );
      expect(displayTeamNameFor('team-own', ownTeam)).toBe('Ackers P15');
    });
  });

  describe('Utomstående lag i Village (context: village)', () => {
    it('displays unmasked name if generated from official name builder', () => {
      const builderTeam = {
        id: 'team-other',
        name: 'Snabba Falkarna',
        nameStatus: TeamNameStatus.OK,
        isNameBuilder: true,
        sport: 'FLOORBALL',
      };

      expect(displayTeamNameFor('team-viewer', builderTeam, { context: 'village' })).toBe(
        'Snabba Falkarna',
      );
    });

    it('automatically recognizes approved name builder name even if isNameBuilder flag is not set', () => {
      const recognizedTeam = {
        id: 'team-other',
        name: 'Modiga Drakarna',
        nameStatus: TeamNameStatus.OK,
        sport: 'FOOTBALL',
      };

      expect(displayTeamNameFor('team-viewer', recognizedTeam, { context: 'village' })).toBe(
        'Modiga Drakarna',
      );
    });

    it('masks non-namebuilder free text names with neutral sport name', () => {
      const floorballTeam = {
        id: 'team-other',
        name: 'Ackers P15',
        nameStatus: TeamNameStatus.OK,
        isNameBuilder: false,
        sport: 'FLOORBALL',
      };

      expect(displayTeamNameFor('team-viewer', floorballTeam, { context: 'village' })).toBe(
        'Klubbhjältarna',
      );

      const footballTeam = {
        id: 'team-other',
        name: 'Täby F13',
        nameStatus: TeamNameStatus.OK,
        isNameBuilder: false,
        sport: 'FOOTBALL',
      };

      expect(displayTeamNameFor('team-viewer', footballTeam, { context: 'village' })).toBe(
        'Bollkonstnärerna',
      );
    });

    it('masks with general fallback Arenakompisarna when sport is unspecified', () => {
      const unspecificTeam = {
        id: 'team-other',
        name: 'Klubbkamraterna',
        nameStatus: TeamNameStatus.OK,
        isNameBuilder: false,
      };

      expect(displayTeamNameFor('team-viewer', unspecificTeam, { context: 'village' })).toBe(
        'Arenakompisarna',
      );
    });

    it('masks hidden teams even if name came from name builder', () => {
      const hiddenBuilderTeam = {
        id: 'team-other',
        name: 'Snabba Falkarna',
        nameStatus: TeamNameStatus.HIDDEN,
        isNameBuilder: true,
        sport: 'FLOORBALL',
      };

      expect(
        displayTeamNameFor('team-viewer', hiddenBuilderTeam, { context: 'village' }),
      ).toBe('Klubbhjältarna');
    });
  });

  describe('Utomstående lag i allmän kontext (match / ledartavla)', () => {
    it('masks with Motståndarlaget when status is hidden', () => {
      const hiddenTeam = {
        id: 'team-other',
        name: 'Snabba Falkarna',
        nameStatus: TeamNameStatus.HIDDEN,
      };

      expect(displayTeamNameFor('team-viewer', hiddenTeam)).toBe('Motståndarlaget');
      expect(displayTeamNameFor('team-viewer', hiddenTeam, { context: 'match' })).toBe(
        'Motståndarlaget',
      );
    });

    it('shows name when status is ok', () => {
      const okTeam = {
        id: 'team-other',
        name: 'Snabba Falkarna',
        nameStatus: TeamNameStatus.OK,
      };

      expect(displayTeamNameFor('team-viewer', okTeam)).toBe('Snabba Falkarna');
    });
  });

  describe('isOfficialNameBuilderName', () => {
    it('accepts approved 2-word combinations', () => {
      expect(isOfficialNameBuilderName('Snabba Falkarna')).toBe(true);
      expect(isOfficialNameBuilderName('Modiga Lodjuren')).toBe(true);
      expect(isOfficialNameBuilderName('Gyllene Drakarna')).toBe(true);
      expect(isOfficialNameBuilderName('Blåa Blixten')).toBe(true);
      expect(isOfficialNameBuilderName('Blåa Blixtarna')).toBe(true);
    });

    it('accepts approved single collective nouns', () => {
      expect(isOfficialNameBuilderName('Blixtarna')).toBe(true);
      expect(isOfficialNameBuilderName('Tigrarna')).toBe(true);
      expect(isOfficialNameBuilderName('Innebandyhjältarna')).toBe(true);
      expect(isOfficialNameBuilderName('Skogsstjärnorna')).toBe(true);
    });

    it('rejects unapproved words and free text', () => {
      expect(isOfficialNameBuilderName('Ackers P15')).toBe(false);
      expect(isOfficialNameBuilderName('Täby F13')).toBe(false);
      expect(isOfficialNameBuilderName('Falkarna 2015')).toBe(false);
      expect(isOfficialNameBuilderName('')).toBe(false);
    });
  });
});
