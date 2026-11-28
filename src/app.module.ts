import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { CommonModule } from './common/common.module';
import { JwtUserContextInterceptor } from './common/interceptors/jwt-user-context.interceptor';
import { SalasModule } from './salas/salas.module';
import { GenerosModule } from './generos/generos.module';
import { PeliculasModule } from './peliculas/peliculas.module';
import { FuncionesModule } from './funciones/funciones.module';
import { ClientesModule } from './clientes/clientes.module';
import { BoletosModule } from './boletos/boletos.module';
import { AuthModule } from './auth/auth.module';
import { Sala } from './salas/entities/sala.entity';
import { Genero } from './generos/entities/genero.entity';
import { Pelicula } from './peliculas/entities/pelicula.entity';
import { Funcion } from './funciones/entities/funcion.entity';
import { Cliente } from './clientes/entities/cliente.entity';
import { Boleto } from './boletos/entities/boleto.entity';
import { Usuario } from './auth/entities/usuario.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_DATABASE', 'cinema_db'),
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
        // Usar migraciones. Solo activar synchronize con DB_SYNCHRONIZE=true (nunca en producción).
        synchronize: configService.get<string>('DB_SYNCHRONIZE') === 'true',
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        migrationsRun: configService.get<string>('DB_MIGRATIONS_RUN') === 'true',
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
    }),
    CommonModule,
    SalasModule,
    GenerosModule,
    PeliculasModule,
    FuncionesModule,
    ClientesModule,
    BoletosModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: JwtUserContextInterceptor,
    },
  ],
})
export class AppModule {}
