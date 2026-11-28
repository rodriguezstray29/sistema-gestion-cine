import { PartialType, OmitType } from '@nestjs/swagger';
import { CreatePeliculaDto } from './create-pelicula.dto';

export class UpdatePeliculaDto extends PartialType(
  OmitType(CreatePeliculaDto, ['idGeneros'] as const),
) {}
