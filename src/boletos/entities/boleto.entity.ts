import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Funcion } from '../../funciones/entities/funcion.entity';
import { Cliente } from '../../clientes/entities/cliente.entity';

@Entity('boleto')
export class Boleto {
  @PrimaryGeneratedColumn({ name: 'idBoleto' })
  idBoleto: number;

  @Column({ name: 'idFuncion' })
  idFuncion: number;

  @Column({ name: 'idCliente' })
  idCliente: number;

  @Column({ name: 'numeroAsiento', type: 'int' })
  numeroAsiento: number;

  @Column({ name: 'precioPagado', type: 'decimal', precision: 10, scale: 2 })
  precioPagado: number;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizadoEn', type: 'timestamp' })
  actualizadoEn: Date;

  @DeleteDateColumn({ name: 'eliminadoEn', type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @ManyToOne(() => Funcion, (funcion) => funcion.boletos, { eager: false })
  @JoinColumn({ name: 'idFuncion' })
  funcion: Funcion;

  @ManyToOne(() => Cliente, (cliente) => cliente.boletos, { eager: false })
  @JoinColumn({ name: 'idCliente' })
  cliente: Cliente;
}
