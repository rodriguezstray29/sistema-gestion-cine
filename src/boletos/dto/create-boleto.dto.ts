import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateBoletoDto {
  @ApiProperty({ example: 1, description: 'ID de la función (debe existir)' })
  @IsInt()
  idFuncion: number;

  @ApiProperty({ example: 1, description: 'ID del cliente (debe existir)' })
  @IsInt()
  idCliente: number;

  @ApiProperty({ example: 15, description: 'Número de asiento (1 a capacidad de la sala)' })
  @IsInt()
  @Min(1)
  numeroAsiento: number;

  @ApiPropertyOptional({
    example: 45.5,
    description: 'Precio pagado. Si no se envía, se usa el precio de la función',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precioPagado?: number;
}
