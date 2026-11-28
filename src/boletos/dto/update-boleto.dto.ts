import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, Min, IsOptional } from 'class-validator';

export class UpdateBoletoDto {
  @ApiPropertyOptional({ example: 20, description: 'Nuevo número de asiento' })
  @IsOptional()
  @IsInt()
  @Min(1)
  numeroAsiento?: number;

  @ApiPropertyOptional({ example: 50.0, description: 'Nuevo precio pagado' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precioPagado?: number;
}
