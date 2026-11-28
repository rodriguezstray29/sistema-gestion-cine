import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
} from 'typeorm';
import { Pelicula } from '../../peliculas/entities/pelicula.entity';

@Entity('genero')
export class Genero {
  @PrimaryGeneratedColumn({ name: 'idGenero' })
  idGenero: number;

  @Column({ type: 'varchar', length: 50 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @ManyToMany(() => Pelicula, (pelicula) => pelicula.generos)
  peliculas: Pelicula[];
}
