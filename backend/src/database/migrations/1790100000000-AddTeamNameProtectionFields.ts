import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * ADR-0039 / Krav K1 & K3: Adds name_status and is_name_builder to Team table.
 *
 * - name_status: indicates whether the team name is ok, hidden, or renamed_by_staff.
 * - is_name_builder: boolean flag indicating if the team name originated from the
 *   official Name Builder (used for safe unmasked display in Village).
 */
export class AddTeamNameProtectionFields1790100000000
  implements MigrationInterface
{
  name = 'AddTeamNameProtectionFields1790100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "name_status" varchar(32) NOT NULL DEFAULT 'ok'`,
    );
    await queryRunner.query(
      `ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "is_name_builder" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "team" DROP COLUMN IF EXISTS "is_name_builder"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team" DROP COLUMN IF EXISTS "name_status"`,
    );
  }
}
