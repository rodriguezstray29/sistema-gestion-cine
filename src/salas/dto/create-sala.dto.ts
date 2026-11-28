import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsIn, Min, MaxLength } from 'class-validator';

export class CreateSalaDto {
  @ApiProperty({ example: 'Sala 1', description: 'Nombre de la sala' })
  @IsString()
  @MaxLength(100)
  nombre: string;

  @ApiProperty({ example: 120, description: 'Capacidad de asientos' })
  @IsInt()
  @Min(1)
  capacidad: number;

  @ApiProperty({ example: '2D', enum: ['2D', '3D', 'IMAX'], description: 'Tipo de sala' })
  @IsString()
  @IsIn(['2D', '3D', 'IMAX'])
  tipo: string;
}
