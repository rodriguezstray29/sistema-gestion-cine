import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { Sala } from '../salas/entities/sala.entity';
import { Genero } from '../generos/entities/genero.entity';
import { Pelicula } from '../peliculas/entities/pelicula.entity';
import { Funcion } from '../funciones/entities/funcion.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Boleto } from '../boletos/entities/boleto.entity';
import { Usuario } from '../auth/entities/usuario.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';

config(); // carga variables de .env

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'cinema_db',
  entities: [
    Sala,
    Genero,
    Pelicula,
    Funcion,
    Cliente,
    Boleto,
    Usuario,
    RefreshToken,
  ],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false, // Nunca usar synchronize con migraciones
  logging: process.env.NODE_ENV === 'development',
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
