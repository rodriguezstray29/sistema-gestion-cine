import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { Boleto } from '../../boletos/entities/boleto.entity';

@Entity('cliente')
export class Cliente {
  @PrimaryGeneratedColumn({ name: 'idCliente' })
  idCliente: number;

  @Column({ type: 'varchar', length: 100 })
  nombres: string;

  @Column({ type: 'varchar', length: 100 })
  paterno: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  materno: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @OneToMany(() => Boleto, (boleto) => boleto.cliente)
  boletos: Boleto[];
}
