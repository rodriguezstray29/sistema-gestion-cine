import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Usuario } from './usuario.entity';

@Entity('refresh_token')
export class RefreshToken {
  @PrimaryGeneratedColumn({ name: 'idRefreshToken' })
  idRefreshToken: number;

  @Column({ name: 'idUsuario' })
  idUsuario: number;

  /**
   * Familia de la cadena de rotación.
   * Si se reutiliza un token ya rotado de la familia, se revoca toda la familia
   * (protección ante robo + replay).
   */
  @Index()
  @Column({ name: 'familyId', type: 'uuid' })
  familyId: string;

  /** HMAC-SHA256 del refresh token (nunca en texto plano) */
  @Index({ unique: true })
  @Column({ name: 'tokenHash', type: 'varchar', length: 64 })
  tokenHash: string;

  @Column({ name: 'expiresAt', type: 'timestamp' })
  expiresAt: Date;

  @Column({ name: 'revokedAt', type: 'timestamp', nullable: true })
  revokedAt: Date | null;

  /** Motivo de revocación: rotation | logout | reuse_detected | expired */
  @Column({ name: 'revokedReason', type: 'varchar', length: 32, nullable: true })
  revokedReason: string | null;

  @CreateDateColumn({ name: 'creadoEn', type: 'timestamp' })
  creadoEn: Date;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUsuario' })
  usuario: Usuario;
}
