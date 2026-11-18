import { Team } from '../teams/entities/team.entity';
import { TeamNameStatus } from '../teams/display-team-name.util';
import { VillageService } from './village.service';

describe('VillageService (Krav K3 & Spec I-004 v3)', () => {
  function createMockRepo(teams: Partial<Team>[]) {
    return {
      find: jest.fn(({ where }: { where?: Partial<Team> }) => {
        let result = teams;
        if (where?.isTest !== undefined) {
          result = result.filter((t) => t.isTest === where.isTest);
        }
        return Promise.resolve(result);
      }),
      findOne: jest.fn(({ where }: { where: { id: string } }) => {
        const found = teams.find((t) => t.id === where.id) || null;
        return Promise.resolve(found);
      }),
    };
  }

  describe('k-anonymitet (<10 utomstående lag)', () => {
    it('returns empty arenas and CALM level when fewer than 10 qualified teams exist', async () => {
      const teams: Partial<Team>[] = [
        { id: 't1', name: 'Snabba Falkarna', isTest: false, isNameBuilder: true },
        { id: 't2', name: 'Modiga Drakarna', isTest: false, isNameBuilder: true },
        { id: 't3', name: 'Blixtarna', isTest: false, isNameBuilder: true },
      ];

      const repo = createMockRepo(teams);
      const service = new VillageService(repo as never);

      const view = await service.getVillageView('t1');

      expect(view.ownArena).toEqual({
        sport: 'FLOORBALL',
        name: 'Snabba Falkarna',
        optedIn: true,
      });

      for (const sport of view.sports) {
        expect(sport.level).toBe('CALM');
        expect(sport.arenas).toEqual([]);
      }
    });
  });

  describe('Maskering av utomstående lag (Krav K3)', () => {
    it('masks non-namebuilder team names and preserves namebuilder names for >=10 teams', async () => {
      const teams: Partial<Team>[] = [
        { id: 'own-1', name: 'Ackers P15', isTest: false, isNameBuilder: false },
        // 10 other teams
        { id: 't1', name: 'Ackers P15', isTest: false, isNameBuilder: false }, // Should be masked!
        { id: 't2', name: 'Täby F13', isTest: false, isNameBuilder: false }, // Should be masked!
        { id: 't3', name: 'Snabba Falkarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't4', name: 'Modiga Drakarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't5', name: 'Blixtarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't6', name: 'Tigrarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't7', name: 'Gyllene Drakarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't8', name: 'Innebandyhjältarna', isTest: false, isNameBuilder: true }, // Preserved!
        { id: 't9', name: 'Vilda Vargarna', isTest: false, isNameBuilder: true }, // Preserved!
        {
          id: 't10',
          name: 'Snabba Falkarna',
          isTest: false,
          isNameBuilder: true,
          nameStatus: TeamNameStatus.HIDDEN,
        }, // Hidden => masked!
        { id: 't11', name: 'Modiga Lodjuren', isTest: false, isNameBuilder: true }, // Preserved!
      ];

      const repo = createMockRepo(teams);
      const service = new VillageService(repo as never);

      const view = await service.getVillageView('own-1');

      // Own team sees its own name in ownArena
      expect(view.ownArena).toEqual({
        sport: 'FLOORBALL',
        name: 'Ackers P15',
        optedIn: true,
      });

      const floorball = view.sports.find((s) => s.sport === 'FLOORBALL');
      expect(floorball).toBeDefined();
      expect(floorball!.arenas.length).toBe(11);

      // t1: Ackers P15 (not namebuilder) -> masked to neutral sport name 'Klubbhjältarna'
      expect(floorball!.arenas[0].name).toBe('Klubbhjältarna');
      expect(floorball!.arenas[0].slot).toBe('s1');

      // t2: Täby F13 (not namebuilder) -> masked to 'Klubbhjältarna'
      expect(floorball!.arenas[1].name).toBe('Klubbhjältarna');

      // t3: Snabba Falkarna (official name builder) -> unmasked
      expect(floorball!.arenas[2].name).toBe('Snabba Falkarna');

      // t4: Modiga Drakarna (official name builder) -> unmasked
      expect(floorball!.arenas[3].name).toBe('Modiga Drakarna');

      // t10: Hidden status -> masked to 'Klubbhjältarna'
      expect(floorball!.arenas[9].name).toBe('Klubbhjältarna');

      // Verify that no arena entry leaks a real team ID
      for (const arena of floorball!.arenas) {
        expect(arena.slot).toMatch(/^s\d+$/);
        expect(arena.slot).not.toContain('own-1');
        expect(arena.slot).not.toContain('t1');
      }

      // Verify that "Ackers P15" or "Täby F13" NEVER appears in any external arena
      for (const sport of view.sports) {
        for (const arena of sport.arenas) {
          expect(arena.name).not.toBe('Ackers P15');
          expect(arena.name).not.toBe('Täby F13');
        }
      }
    });

    it('excludes test teams from Village arena calculations', async () => {
      const teams: Partial<Team>[] = [
        { id: 'test-1', name: 'Test Team', isTest: true },
      ];

      const repo = createMockRepo(teams);
      const service = new VillageService(repo as never);

      const view = await service.getVillageView('test-1');
      for (const sport of view.sports) {
        expect(sport.arenas).toEqual([]);
      }
    });
  });
});
