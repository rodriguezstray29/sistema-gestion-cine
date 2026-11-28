import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Sala } from '../../salas/entities/sala.entity';
import { Pelicula } from '../../peliculas/entities/pelicula.entity';
import { Boleto } from '../../boletos/entities/boleto.entity';

@Entity('funcion')
export class Funcion {
  @PrimaryGeneratedColumn({ name: 'idFuncion' })
  idFuncion: number;

  @Column({ name: 'idSala' })
  idSala: number;

  @Column({ name: 'idPelicula' })
  idPelicula: number;

  @Column({ name: 'fechaHora', type: 'timestamp' })
  fechaHora: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @ManyToOne(() => Sala, (sala) => sala.funciones, { eager: false })
  @JoinColumn({ name: 'idSala' })
  sala: Sala;

  @ManyToOne(() => Pelicula, (pelicula) => pelicula.funciones, { eager: false })
  @JoinColumn({ name: 'idPelicula' })
  pelicula: Pelicula;

  @OneToMany(() => Boleto, (boleto) => boleto.funcion)
  boletos: Boleto[];
}
