import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migración OPCIONAL: triggers de auditoría en PostgreSQL.
 *
 * Qué hace:
 * - Crea tabla append-only `audit_log`
 * - Función genérica `fn_audit_row_change()` que registra INSERT / UPDATE / DELETE
 * - Detecta soft-delete (cuando `eliminadoEn` pasa de NULL a valor) como acción SOFT_DELETE
 * - Adjunta triggers a las tablas de negocio del cine
 *
 * No forma parte de los requisitos obligatorios de la práctica TAW-251.
 * Aplicar solo si se desea trazabilidad a nivel de BD (incluso fuera de NestJS).
 */
export class AuditTriggers1732660000000 implements MigrationInterface {
  name = 'AuditTriggers1732660000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Tabla de auditoría (append-only por convención de uso)
    await queryRunner.query(`
      CREATE TABLE "audit_log" (
        "id" BIGSERIAL PRIMARY KEY,
        "tabla" varchar(64) NOT NULL,
        "accion" varchar(16) NOT NULL,
        "registroId" varchar(64),
        "datosAnteriores" jsonb,
        "datosNuevos" jsonb,
        "usuarioDb" varchar(64) DEFAULT current_user,
        -- Propagado desde Nest vía set_config('app.user_id' / 'app.username')
        "usuarioApp" varchar(64),
        "usernameApp" varchar(64),
        "txid" bigint DEFAULT txid_current(),
        "creadoEn" timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_audit_log_tabla_creadoEn"
      ON "audit_log" ("tabla", "creadoEn" DESC)
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_audit_log_registroId"
      ON "audit_log" ("tabla", "registroId")
    `);

    // Función genérica reutilizable en varias tablas
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION fn_audit_row_change()
      RETURNS TRIGGER
      LANGUAGE plpgsql
      AS $$
      DECLARE
        v_accion text;
        v_registro_id text;
        v_old jsonb;
        v_new jsonb;
      BEGIN
        v_old := CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END;
        v_new := CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END;

        -- Detectar soft-delete típico de TypeORM (eliminadoEn NULL -> timestamp)
        IF TG_OP = 'UPDATE'
           AND (to_jsonb(OLD) ? 'eliminadoEn')
           AND (OLD."eliminadoEn" IS NULL)
           AND (NEW."eliminadoEn" IS NOT NULL)
        THEN
          v_accion := 'SOFT_DELETE';
        ELSIF TG_OP = 'UPDATE'
           AND (to_jsonb(OLD) ? 'eliminadoEn')
           AND (OLD."eliminadoEn" IS NOT NULL)
           AND (NEW."eliminadoEn" IS NULL)
        THEN
          v_accion := 'RESTORE';
        ELSE
          v_accion := TG_OP; -- INSERT | UPDATE | DELETE
        END IF;

        -- Resolver PK según tabla (nombres del esquema del cine)
        v_registro_id := CASE TG_TABLE_NAME
          WHEN 'sala' THEN COALESCE(NEW."idSala", OLD."idSala")::text
          WHEN 'genero' THEN COALESCE(NEW."idGenero", OLD."idGenero")::text
          WHEN 'pelicula' THEN COALESCE(NEW."idPelicula", OLD."idPelicula")::text
          WHEN 'funcion' THEN COALESCE(NEW."idFuncion", OLD."idFuncion")::text
          WHEN 'cliente' THEN COALESCE(NEW."idCliente", OLD."idCliente")::text
          WHEN 'boleto' THEN COALESCE(NEW."idBoleto", OLD."idBoleto")::text
          WHEN 'usuario' THEN COALESCE(NEW."idUsuario", OLD."idUsuario")::text
          WHEN 'pelicula_genero' THEN
            COALESCE(NEW."idPelicula", OLD."idPelicula")::text
            || '-' ||
            COALESCE(NEW."idGenero", OLD."idGenero")::text
          ELSE COALESCE(
            (v_new ->> 'id'),
            (v_old ->> 'id'),
            'unknown'
          )
        END;

        INSERT INTO "audit_log" (
          "tabla", "accion", "registroId",
          "datosAnteriores", "datosNuevos",
          "usuarioDb", "usuarioApp", "usernameApp",
          "txid", "creadoEn"
        ) VALUES (
          TG_TABLE_NAME,
          v_accion,
          v_registro_id,
          v_old,
          v_new,
          current_user,
          NULLIF(current_setting('app.user_id', true), ''),
          NULLIF(current_setting('app.username', true), ''),
          txid_current(),
          now()
        );

        IF TG_OP = 'DELETE' THEN
          RETURN OLD;
        END IF;
        RETURN NEW;
      END;
      $$;
    `);

    // Triggers en tablas de negocio
    const tables = [
      'sala',
      'genero',
      'pelicula',
      'funcion',
      'cliente',
      'boleto',
      'usuario',
      'pelicula_genero',
    ];

    for (const table of tables) {
      await queryRunner.query(`
        CREATE TRIGGER "trg_audit_${table}"
        AFTER INSERT OR UPDATE OR DELETE ON "${table}"
        FOR EACH ROW
        EXECUTE FUNCTION fn_audit_row_change()
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'sala',
      'genero',
      'pelicula',
      'funcion',
      'cliente',
      'boleto',
      'usuario',
      'pelicula_genero',
    ];

    for (const table of tables) {
      await queryRunner.query(
        `DROP TRIGGER IF EXISTS "trg_audit_${table}" ON "${table}"`,
      );
    }

    await queryRunner.query(`DROP FUNCTION IF EXISTS fn_audit_row_change()`);
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_log"`);
  }
}
