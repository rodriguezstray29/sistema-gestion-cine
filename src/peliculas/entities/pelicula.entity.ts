import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Funcion } from '../../funciones/entities/funcion.entity';
import { Genero } from '../../generos/entities/genero.entity';

@Entity('pelicula')
export class Pelicula {
  @PrimaryGeneratedColumn({ name: 'idPelicula' })
  idPelicula: number;

  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  sinopsis: string;

  @Column({ type: 'int', name: 'duracionMin' })
  duracionMin: number;

  @Column({ type: 'varchar', length: 10 })
  clasificacion: string; // ATP, +13, +18

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @OneToMany(() => Funcion, (funcion) => funcion.pelicula)
  funciones: Funcion[];

  @ManyToMany(() => Genero, (genero) => genero.peliculas, {
    cascade: true,
  })
  @JoinTable({
    name: 'pelicula_genero',
    joinColumn: { name: 'idPelicula', referencedColumnName: 'idPelicula' },
    inverseJoinColumn: { name: 'idGenero', referencedColumnName: 'idGenero' },
  })
  generos: Genero[];
}
