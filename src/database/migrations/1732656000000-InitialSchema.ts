import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migración inicial del Sistema de Gestión de Cine.
 * Crea todas las tablas según el diagrama entidad-relación de la práctica TAW-251.
 */
export class InitialSchema1732656000000 implements MigrationInterface {
  name = 'InitialSchema1732656000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ========== SALA ==========
    await queryRunner.query(`
      CREATE TABLE "sala" (
        "idSala" SERIAL NOT NULL,
        "nombre" character varying(100) NOT NULL,
        "capacidad" integer NOT NULL,
        "tipo" character varying(10) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_sala" PRIMARY KEY ("idSala")
      )
    `);

    // ========== GENERO ==========
    await queryRunner.query(`
      CREATE TABLE "genero" (
        "idGenero" SERIAL NOT NULL,
        "nombre" character varying(50) NOT NULL,
        "descripcion" text,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_genero" PRIMARY KEY ("idGenero")
      )
    `);

    // ========== PELICULA ==========
    await queryRunner.query(`
      CREATE TABLE "pelicula" (
        "idPelicula" SERIAL NOT NULL,
        "titulo" character varying(200) NOT NULL,
        "sinopsis" text,
        "duracionMin" integer NOT NULL,
        "clasificacion" character varying(10) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_pelicula" PRIMARY KEY ("idPelicula")
      )
    `);

    // ========== FUNCION ==========
    await queryRunner.query(`
      CREATE TABLE "funcion" (
        "idFuncion" SERIAL NOT NULL,
        "idSala" integer NOT NULL,
        "idPelicula" integer NOT NULL,
        "fechaHora" TIMESTAMP NOT NULL,
        "precio" numeric(10,2) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_funcion" PRIMARY KEY ("idFuncion")
      )
    `);

    // ========== CLIENTE ==========
    await queryRunner.query(`
      CREATE TABLE "cliente" (
        "idCliente" SERIAL NOT NULL,
        "nombres" character varying(100) NOT NULL,
        "paterno" character varying(100) NOT NULL,
        "materno" character varying(100),
        "email" character varying(150) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_cliente" PRIMARY KEY ("idCliente"),
        CONSTRAINT "UQ_cliente_email" UNIQUE ("email")
      )
    `);

    // ========== BOLETO (tabla intermedia N:M manual) ==========
    await queryRunner.query(`
      CREATE TABLE "boleto" (
        "idBoleto" SERIAL NOT NULL,
        "idFuncion" integer NOT NULL,
        "idCliente" integer NOT NULL,
        "numeroAsiento" integer NOT NULL,
        "precioPagado" numeric(10,2) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_boleto" PRIMARY KEY ("idBoleto")
      )
    `);

    // ========== USUARIO (auth opcional) ==========
    await queryRunner.query(`
      CREATE TABLE "usuario" (
        "idUsuario" SERIAL NOT NULL,
        "username" character varying(50) NOT NULL,
        "email" character varying(150) NOT NULL,
        "password" character varying(255) NOT NULL,
        "creadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "actualizadoEn" TIMESTAMP NOT NULL DEFAULT now(),
        "eliminadoEn" TIMESTAMP,
        CONSTRAINT "PK_usuario" PRIMARY KEY ("idUsuario"),
        CONSTRAINT "UQ_usuario_username" UNIQUE ("username"),
        CONSTRAINT "UQ_usuario_email" UNIQUE ("email")
      )
    `);

    // ========== PELICULA_GENERO (tabla intermedia N:M automática) ==========
    await queryRunner.query(`
      CREATE TABLE "pelicula_genero" (
        "idPelicula" integer NOT NULL,
        "idGenero" integer NOT NULL,
        CONSTRAINT "PK_pelicula_genero" PRIMARY KEY ("idPelicula", "idGenero")
      )
    `);

    // ========== FOREIGN KEYS ==========
    await queryRunner.query(`
      ALTER TABLE "funcion"
      ADD CONSTRAINT "FK_funcion_sala"
      FOREIGN KEY ("idSala") REFERENCES "sala"("idSala")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "funcion"
      ADD CONSTRAINT "FK_funcion_pelicula"
      FOREIGN KEY ("idPelicula") REFERENCES "pelicula"("idPelicula")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "boleto"
      ADD CONSTRAINT "FK_boleto_funcion"
      FOREIGN KEY ("idFuncion") REFERENCES "funcion"("idFuncion")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "boleto"
      ADD CONSTRAINT "FK_boleto_cliente"
      FOREIGN KEY ("idCliente") REFERENCES "cliente"("idCliente")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "pelicula_genero"
      ADD CONSTRAINT "FK_pelicula_genero_pelicula"
      FOREIGN KEY ("idPelicula") REFERENCES "pelicula"("idPelicula")
      ON DELETE CASCADE ON UPDATE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "pelicula_genero"
      ADD CONSTRAINT "FK_pelicula_genero_genero"
      FOREIGN KEY ("idGenero") REFERENCES "genero"("idGenero")
      ON DELETE CASCADE ON UPDATE CASCADE
    `);

    // ========== ÍNDICES / INTEGRIDAD DE NEGOCIO ==========
    // Unicidad de asiento por función solo para boletos activos (soft-delete).
    // Garantiza a nivel de BD la regla: no vender el mismo asiento dos veces.
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_boleto_funcion_asiento_activo"
      ON "boleto" ("idFuncion", "numeroAsiento")
      WHERE "eliminadoEn" IS NULL
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_funcion_fechaHora" ON "funcion" ("fechaHora")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_funcion_fechaHora"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "UQ_boleto_funcion_asiento_activo"`);

    await queryRunner.query(`ALTER TABLE "pelicula_genero" DROP CONSTRAINT "FK_pelicula_genero_genero"`);
    await queryRunner.query(`ALTER TABLE "pelicula_genero" DROP CONSTRAINT "FK_pelicula_genero_pelicula"`);
    await queryRunner.query(`ALTER TABLE "boleto" DROP CONSTRAINT "FK_boleto_cliente"`);
    await queryRunner.query(`ALTER TABLE "boleto" DROP CONSTRAINT "FK_boleto_funcion"`);
    await queryRunner.query(`ALTER TABLE "funcion" DROP CONSTRAINT "FK_funcion_pelicula"`);
    await queryRunner.query(`ALTER TABLE "funcion" DROP CONSTRAINT "FK_funcion_sala"`);

    await queryRunner.query(`DROP TABLE "pelicula_genero"`);
    await queryRunner.query(`DROP TABLE "usuario"`);
    await queryRunner.query(`DROP TABLE "boleto"`);
    await queryRunner.query(`DROP TABLE "cliente"`);
    await queryRunner.query(`DROP TABLE "funcion"`);
    await queryRunner.query(`DROP TABLE "pelicula"`);
    await queryRunner.query(`DROP TABLE "genero"`);
    await queryRunner.query(`DROP TABLE "sala"`);
  }
}
