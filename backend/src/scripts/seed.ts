// Phase 1 seed script — creates the minimum data a coach-mediated onboarding
// step would otherwise need, since Coach self-serve team/invite-code
// creation is out of scope for Phase 1 (docs/api/phase1-contract.md).
// Idempotent: safe to re-run against the same database.
//
// Usage: `pnpm run seed` (reads DATABASE_URL from .env, same as migrations).
import dataSource from '../database/data-source';
import {
  encryptPii,
  requirePiiEncryptionKeyFromEnv,
} from '../common/crypto/pii-encryption.util';
import { parentContactIndex } from '../common/crypto/parent-contact-index.util';
import { Coach } from '../coaches/entities/coach.entity';
import {
  ConsentMethod,
  ParentalConsentRecord,
} from '../player-private-info/entities/parental-consent-record.entity';
import { PlayerPrivateInfo } from '../player-private-info/entities/player-private-info.entity';
import { Player } from '../players/entities/player.entity';
import { ParentalConsentStatus } from '../players/player-consent-status.enum';
import { TeamJoinStatus } from '../players/team-join-status.enum';
import { Team } from '../teams/entities/team.entity';
import { TeamCoach } from '../teams/entities/team-coach.entity';
import { Season } from '../team-pool/entities/season.entity';
import { TeamSeasonPot } from '../team-pool/entities/team-season-pot.entity';
import { TeamSeasonPotStatus } from '../team-pool/team-season-pot-status.enum';
import { DEFAULT_TEAM_SEASON_POT_GOAL_THRESHOLD } from '../team-pool/team-season-pot-defaults';

const SEED_INVITE_CODE = 'FALKEN13';
const SEED_TEAM_NAME = 'Snabba Falkarna';
const SEED_COACH_EMAIL = 'coach@ibkfalken.example';
const SEED_SEASON_LABEL = 'Vår 2026';

// Phase 2 (ADR-0005): "Kapten is assigned manually — a seed/admin action,
// same posture Phase 1 took with team/invite-code creation." This creates
// one player purely so the weekly-goal/roster/session-reissue endpoints
// are exercisable without a manual DB step or a real onboarding round-trip
// — parental consent is pre-approved (not just is_captain=true) so this
// player can also immediately log training. A real deployment would flag
// an *existing*, already-onboarded player as captain instead (see
// ADR-0005's "reassigning captaincy" note); a from-scratch seed player is
// the boring choice here, mirroring how the rest of this script creates
// fixtures rather than requiring a live signup first.
const SEED_CAPTAIN_SCREEN_NAME = 'KaptenAnna';
const SEED_CAPTAIN_AVATAR_ID = 'fox';
const SEED_CAPTAIN_BIRTH_YEAR = 2013;
const SEED_CAPTAIN_PARENT_CONTACT = 'kapten-parent@ibkfalken.example';

async function run(): Promise<void> {
  await dataSource.initialize();

  // Fas 4 encryption-at-rest, 2026-07-28 — this script constructs
  // PlayerPrivateInfo rows directly via the raw repository (it's a
  // standalone script outside PlayerPrivateInfoModule, not subject to
  // the module-boundary the entity's own comment describes), so it has
  // to encrypt here itself rather than relying on
  // PlayerPrivateInfoService's write path.
  const piiEncryptionKey = requirePiiEncryptionKeyFromEnv();

  const coachRepo = dataSource.getRepository(Coach);
  const teamRepo = dataSource.getRepository(Team);
  const teamCoachRepo = dataSource.getRepository(TeamCoach);
  const seasonRepo = dataSource.getRepository(Season);
  const potRepo = dataSource.getRepository(TeamSeasonPot);
  const playerRepo = dataSource.getRepository(Player);
  const privateInfoRepo = dataSource.getRepository(PlayerPrivateInfo);
  const consentRecordRepo = dataSource.getRepository(ParentalConsentRecord);

  // The RotateHumanChosenInviteCodes migration replaces FALKEN13 on any
  // database that existed before it, so fall back to the team name —
  // otherwise a re-run would create a second team.
  let team =
    (await teamRepo.findOne({ where: { inviteCode: SEED_INVITE_CODE } })) ??
    (await teamRepo.findOne({ where: { name: SEED_TEAM_NAME } })) ??
    (await teamRepo.findOne({ where: { name: 'IBK Falken P13' } }));

  if (!team) {
    let coach = await coachRepo.findOne({
      where: { email: SEED_COACH_EMAIL },
    });
    if (!coach) {
      coach = await coachRepo.save(
        coachRepo.create({
          email: SEED_COACH_EMAIL,
          displayName: 'Coach Falken',
        }),
      );
      console.log(`Created coach ${coach.id} (${coach.email})`);
    }

    team = await teamRepo.save(
      teamRepo.create({
        name: SEED_TEAM_NAME,
        inviteCode: SEED_INVITE_CODE,
        isNameBuilder: true,
      }),
    );
    console.log(
      `Created team ${team.id} (${team.name}), invite_code=${team.inviteCode}`,
    );

    await teamCoachRepo.save(
      teamCoachRepo.create({ teamId: team.id, coachId: coach.id }),
    );

    const season = await seasonRepo.save(
      seasonRepo.create({
        teamId: team.id,
        label: SEED_SEASON_LABEL,
        startDate: '2026-01-01',
        endDate: '2026-06-30',
      }),
    );
    console.log(`Created season ${season.id} (${season.label})`);

    const pot = await potRepo.save(
      potRepo.create({
        teamId: team.id,
        seasonId: season.id,
        pointsTotal: 0,
        goalThreshold: DEFAULT_TEAM_SEASON_POT_GOAL_THRESHOLD,
        status: TeamSeasonPotStatus.ACTIVE,
      }),
    );
    // Fas 2.7 (ADR-0008 Decision 4): goal_threshold is still a required
    // column (kept, unused, per the ADR) but no response surfaces a
    // "percent toward it" framing anymore — the printed summary shouldn't
    // imply otherwise.
    console.log(
      `Created active TeamSeasonPot ${pot.id} (points_total=0, goal_threshold=${pot.goalThreshold} [unused dormant column, see ADR-0008])`,
    );
  } else {
    console.log(
      `Team with invite code ${SEED_INVITE_CODE} already exists (${team.id}) — skipping team/coach/season/pot seed.`,
    );
  }

  // Phase 2 (ADR-0005): checked independently of the team/coach/season/pot
  // block above so re-running this script against an already-seeded
  // database (the common case once a team exists from a prior Phase 1
  // run) still ensures a captain exists — this script is meant to stay
  // idempotent and safe to re-run, per the file-level comment.
  const existingCaptain = await playerRepo.findOne({
    where: { teamId: team.id, isCaptain: true },
  });
  // A captain must be APPROVED: every captain route now goes through the
  // team-join gate, and the column defaults to PENDING. Repairs databases
  // seeded before this line existed.
  if (
    existingCaptain &&
    existingCaptain.teamJoinStatus !== TeamJoinStatus.APPROVED
  ) {
    existingCaptain.teamJoinStatus = TeamJoinStatus.APPROVED;
    await playerRepo.save(existingCaptain);
  }
  if (!existingCaptain) {
    const captain = await playerRepo.save(
      playerRepo.create({
        teamId: team.id,
        screenName: SEED_CAPTAIN_SCREEN_NAME,
        avatarId: SEED_CAPTAIN_AVATAR_ID,
        birthYear: SEED_CAPTAIN_BIRTH_YEAR,
        parentalConsentStatus: ParentalConsentStatus.APPROVED,
        teamJoinStatus: TeamJoinStatus.APPROVED,
        isCaptain: true,
      }),
    );
    await privateInfoRepo.save(
      privateInfoRepo.create({
        playerId: captain.id,
        parentContact: encryptPii(
          SEED_CAPTAIN_PARENT_CONTACT,
          piiEncryptionKey,
        ),
        parentContactIndex: parentContactIndex(
          SEED_CAPTAIN_PARENT_CONTACT,
          piiEncryptionKey,
        ),
        realName: null,
      }),
    );
    await consentRecordRepo.save(
      consentRecordRepo.create({
        playerId: captain.id,
        status: ParentalConsentStatus.APPROVED,
        method: ConsentMethod.IN_APP_BY_PARENT_ACCOUNT,
      }),
    );
    console.log(
      `Created captain player ${captain.id} (${captain.screenName}), is_captain=true, consent=approved`,
    );
  } else {
    console.log(
      `Team ${team.id} already has a captain (${existingCaptain.screenName}) — skipping.`,
    );
  }

  console.log(`\nSeed complete. Invite code for the app: ${team.inviteCode}`);

  await dataSource.destroy();
}

run().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
