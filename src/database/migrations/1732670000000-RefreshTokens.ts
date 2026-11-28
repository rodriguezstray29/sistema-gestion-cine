import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tabla para refresh tokens (hash, familia de rotación, revocación).
 * Complementario a la autenticación JWT de la práctica.
 */
export class RefreshTokens1732670000000 implements MigrationInterface {
  name = 'RefreshTokens1732670000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "refresh_token" (
        "idRefreshToken" SERIAL NOT NULL,
        "idUsuario" integer NOT NULL,
        "familyId" uuid NOT NULL,
        "tokenHash" character varying(64) NOT NULL,
        "expiresAt" TIMESTAMP NOT NULL,
        "revokedAt" TIMESTAMP,
        "revokedReason" character varying(32),
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_refresh_token" PRIMARY KEY ("idRefreshToken"),
        CONSTRAINT "UQ_refresh_token_hash" UNIQUE ("tokenHash"),
        CONSTRAINT "FK_refresh_token_usuario"
          FOREIGN KEY ("idUsuario") REFERENCES "usuario"("idUsuario")
          ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_refresh_token_usuario"
      ON "refresh_token" ("idUsuario")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_refresh_token_family"
      ON "refresh_token" ("familyId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_token_family"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_refresh_token_usuario"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "refresh_token"`);
  }
}
