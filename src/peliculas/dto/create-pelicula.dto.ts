import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsInt,
  IsIn,
  Min,
  MaxLength,
  IsOptional,
  IsArray,
  ArrayMinSize,
} from 'class-validator';

export class CreatePeliculaDto {
  @ApiProperty({ example: 'Inception', description: 'Título de la película' })
  @IsString()
  @MaxLength(200)
  titulo: string;

  @ApiPropertyOptional({
    example: 'Un ladrón que roba secretos a través del sueño...',
    description: 'Sinopsis de la película',
  })
  @IsOptional()
  @IsString()
  sinopsis?: string;

  @ApiProperty({ example: 148, description: 'Duración en minutos' })
  @IsInt()
  @Min(1)
  duracionMin: number;

  @ApiProperty({
    example: '+13',
    enum: ['ATP', '+13', '+18'],
    description: 'Clasificación de la película',
  })
  @IsString()
  @IsIn(['ATP', '+13', '+18'])
  clasificacion: string;

  @ApiPropertyOptional({
    example: [1, 2],
    description: 'IDs de géneros a asignar (deben existir)',
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @ArrayMinSize(1)
  idGeneros?: number[];
}
