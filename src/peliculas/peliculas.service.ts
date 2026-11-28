import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Pelicula } from './entities/pelicula.entity';
import { CreatePeliculaDto } from './dto/create-pelicula.dto';
import { UpdatePeliculaDto } from './dto/update-pelicula.dto';
import { GenerosService } from '../generos/generos.service';

@Injectable()
export class PeliculasService {
  constructor(
    @InjectRepository(Pelicula)
    private readonly peliculaRepository: Repository<Pelicula>,
    private readonly generosService: GenerosService,
  ) {}

  async create(createPeliculaDto: CreatePeliculaDto): Promise<Pelicula> {
    const { idGeneros, ...data } = createPeliculaDto;
    const pelicula = this.peliculaRepository.create(data);

    if (idGeneros && idGeneros.length > 0) {
      const generos = await this.generosService.findByIds(idGeneros);
      pelicula.generos = generos;
    }

    return this.peliculaRepository.save(pelicula);
  }

  async findAll(): Promise<Pelicula[]> {
    return this.peliculaRepository.find({
      relations: ['generos'],
      order: { idPelicula: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Pelicula> {
    const pelicula = await this.peliculaRepository.findOne({
      where: { idPelicula: id },
      relations: ['generos', 'funciones'],
    });
    if (!pelicula) {
      throw new NotFoundException(`La película con id ${id} no existe`);
    }
    return pelicula;
  }

  async update(id: number, updatePeliculaDto: UpdatePeliculaDto): Promise<Pelicula> {
    const pelicula = await this.findOne(id);
    Object.assign(pelicula, updatePeliculaDto);
    return this.peliculaRepository.save(pelicula);
  }

  async remove(id: number): Promise<{ message: string }> {
    const pelicula = await this.findOne(id);
    await this.peliculaRepository.softRemove(pelicula);
    return { message: `Película con id ${id} eliminada correctamente` };
  }

  async assignGeneros(id: number, idGeneros: number[]): Promise<Pelicula> {
    const pelicula = await this.findOne(id);
    const generos = await this.generosService.findByIds(idGeneros);

    // Merge without duplicates
    const existingIds = new Set(pelicula.generos.map((g) => g.idGenero));
    const newGeneros = generos.filter((g) => !existingIds.has(g.idGenero));
    pelicula.generos = [...pelicula.generos, ...newGeneros];

    return this.peliculaRepository.save(pelicula);
  }

  async removeGenero(idPelicula: number, idGenero: number): Promise<Pelicula> {
    const pelicula = await this.findOne(idPelicula);
    const exists = pelicula.generos.some((g) => g.idGenero === idGenero);
    if (!exists) {
      throw new NotFoundException(
        `El género con id ${idGenero} no está asignado a la película ${idPelicula}`,
      );
    }
    pelicula.generos = pelicula.generos.filter((g) => g.idGenero !== idGenero);
    return this.peliculaRepository.save(pelicula);
  }
}
