import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, ArrayMinSize } from 'class-validator';

export class AssignGenerosDto {
  @ApiProperty({
    example: [1, 2],
    description: 'IDs de géneros a asignar a la película',
    type: [Number],
  })
  @IsArray()
  @IsInt({ each: true })
  @ArrayMinSize(1)
  idGeneros: number[];
}
