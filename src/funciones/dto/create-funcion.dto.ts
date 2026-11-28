import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsDateString, Min } from 'class-validator';

export class CreateFuncionDto {
  @ApiProperty({ example: 1, description: 'ID de la sala (debe existir)' })
  @IsInt()
  idSala: number;

  @ApiProperty({ example: 1, description: 'ID de la película (debe existir)' })
  @IsInt()
  idPelicula: number;

  @ApiProperty({
    example: '2026-12-01T20:30:00.000Z',
    description: 'Fecha y hora de la función',
  })
  @IsDateString()
  fechaHora: string;

  @ApiProperty({ example: 45.5, description: 'Precio del boleto' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio: number;
}
