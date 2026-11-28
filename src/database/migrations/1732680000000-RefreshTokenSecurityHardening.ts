import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Endurecimiento: familyId + revokedReason para detección de reutilización.
 * Idempotente si la migración inicial ya creó estas columnas.
 */
export class RefreshTokenSecurityHardening1732680000000
  implements MigrationInterface
{
  name = 'RefreshTokenSecurityHardening1732680000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // familyId
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'refresh_token' AND column_name = 'familyId'
        ) THEN
          ALTER TABLE "refresh_token" ADD COLUMN "familyId" uuid;
          UPDATE "refresh_token" SET "familyId" = gen_random_uuid() WHERE "familyId" IS NULL;
          ALTER TABLE "refresh_token" ALTER COLUMN "familyId" SET NOT NULL;
          CREATE INDEX IF NOT EXISTS "IDX_refresh_token_family" ON "refresh_token" ("familyId");
        END IF;
      END $$;
    `);

    // revokedReason
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_name = 'refresh_token' AND column_name = 'revokedReason'
        ) THEN
          ALTER TABLE "refresh_token" ADD COLUMN "revokedReason" character varying(32);
        END IF;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "refresh_token" DROP COLUMN IF EXISTS "revokedReason"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_refresh_token_family"`,
    );
    await queryRunner.query(
      `ALTER TABLE "refresh_token" DROP COLUMN IF EXISTS "familyId"`,
    );
  }
}
