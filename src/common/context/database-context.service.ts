import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { requestContext } from './request-context';

/**
 * Ejecuta trabajo de BD dentro de una transacción donde
 * `app.user_id` (y opcionalmente `app.username`) quedan
 * disponibles para triggers de PostgreSQL vía current_setting().
 *
 * Uso típico en un service:
 *
 *   return this.dbContext.runWithUser(async (manager) => {
 *     return manager.getRepository(Boleto).save(boleto);
 *   });
 */
@Injectable()
export class DatabaseContextService {
  constructor(private readonly dataSource: DataSource) {}

  async runWithUser<T>(
    work: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    const userId = requestContext.getUserId() ?? '';
    const username = requestContext.getUsername() ?? '';

    return this.dataSource.transaction(async (manager) => {
      // true = LOCAL: solo dura esta transacción (seguro con pool de conexiones)
      await manager.query(`SELECT set_config('app.user_id', $1, true)`, [
        userId,
      ]);
      await manager.query(`SELECT set_config('app.username', $1, true)`, [
        username,
      ]);
      return work(manager);
    });
  }

  /**
   * Solo establece las variables en el EntityManager/QueryRunner actual
   * (útil si ya estás dentro de una transacción).
   */
  async applyUserConfig(manager: EntityManager): Promise<void> {
    const userId = requestContext.getUserId() ?? '';
    const username = requestContext.getUsername() ?? '';
    await manager.query(`SELECT set_config('app.user_id', $1, true)`, [userId]);
    await manager.query(`SELECT set_config('app.username', $1, true)`, [
      username,
    ]);
  }
}
