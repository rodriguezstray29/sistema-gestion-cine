import { MigrationInterface, QueryRunner } from 'typeorm';

export class FixAuditFunctionGeneric1732690000000 implements MigrationInterface {
  name = 'FixAuditFunctionGeneric1732690000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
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
          v_accion := TG_OP;
        END IF;

        -- Resolver PK vía jsonb para evitar referencias a columnas inexistentes
        v_registro_id := CASE TG_TABLE_NAME
          WHEN 'sala' THEN COALESCE(v_new->>'idSala', v_old->>'idSala', 'unknown')
          WHEN 'genero' THEN COALESCE(v_new->>'idGenero', v_old->>'idGenero', 'unknown')
          WHEN 'pelicula' THEN COALESCE(v_new->>'idPelicula', v_old->>'idPelicula', 'unknown')
          WHEN 'funcion' THEN COALESCE(v_new->>'idFuncion', v_old->>'idFuncion', 'unknown')
          WHEN 'cliente' THEN COALESCE(v_new->>'idCliente', v_old->>'idCliente', 'unknown')
          WHEN 'boleto' THEN COALESCE(v_new->>'idBoleto', v_old->>'idBoleto', 'unknown')
          WHEN 'usuario' THEN COALESCE(v_new->>'idUsuario', v_old->>'idUsuario', 'unknown')
          WHEN 'pelicula_genero' THEN
            COALESCE(v_new->>'idPelicula', v_old->>'idPelicula', '?')
            || '-' ||
            COALESCE(v_new->>'idGenero', v_old->>'idGenero', '?')
          ELSE COALESCE(v_new->>'id', v_old->>'id', 'unknown')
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // No revertir a la versión defectuosa
  }
}
