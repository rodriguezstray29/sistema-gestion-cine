import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('usuario')
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'idUsuario' })
  idUsuario: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;
}
