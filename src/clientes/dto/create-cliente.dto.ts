import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEmail, MaxLength, IsOptional } from 'class-validator';

export class CreateClienteDto {
  @ApiProperty({ example: 'Juan Carlos', description: 'Nombres del cliente' })
  @IsString()
  @MaxLength(100)
  nombres: string;

  @ApiProperty({ example: 'Pérez', description: 'Apellido paterno' })
  @IsString()
  @MaxLength(100)
  paterno: string;

  @ApiPropertyOptional({ example: 'Gómez', description: 'Apellido materno' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  materno?: string;

  @ApiProperty({ example: 'juan.perez@email.com', description: 'Correo electrónico' })
  @IsEmail()
  @MaxLength(150)
  email: string;
}
