import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { Funcion } from '../../funciones/entities/funcion.entity';

@Entity('sala')
export class Sala {
  @PrimaryGeneratedColumn({ name: 'idSala' })
  idSala: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'int' })
  capacidad: number;

  @Column({ type: 'varchar', length: 10 })
  tipo: string; // 2D, 3D, IMAX

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @OneToMany(() => Funcion, (funcion) => funcion.sala)
  funciones: Funcion[];
}
