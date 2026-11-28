import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MaxLength, IsOptional } from 'class-validator';

export class CreateGeneroDto {
  @ApiProperty({ example: 'Acción', description: 'Nombre del género' })
  @IsString()
  @MaxLength(50)
  nombre: string;

  @ApiPropertyOptional({ example: 'Películas de acción y aventura', description: 'Descripción del género' })
  @IsOptional()
  @IsString()
  descripcion?: string;
}
