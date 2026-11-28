import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Genero } from './entities/genero.entity';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';

@Injectable()
export class GenerosService {
  constructor(
    @InjectRepository(Genero)
    private readonly generoRepository: Repository<Genero>,
  ) {}

  async create(createGeneroDto: CreateGeneroDto): Promise<Genero> {
    const genero = this.generoRepository.create(createGeneroDto);
    return this.generoRepository.save(genero);
  }

  async findAll(): Promise<Genero[]> {
    return this.generoRepository.find({
      order: { idGenero: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Genero> {
    const genero = await this.generoRepository.findOne({
      where: { idGenero: id },
      relations: ['peliculas'],
    });
    if (!genero) {
      throw new NotFoundException(`El género con id ${id} no existe`);
    }
    return genero;
  }

  async update(id: number, updateGeneroDto: UpdateGeneroDto): Promise<Genero> {
    const genero = await this.findOne(id);
    Object.assign(genero, updateGeneroDto);
    return this.generoRepository.save(genero);
  }

  async remove(id: number): Promise<{ message: string }> {
    const genero = await this.findOne(id);
    await this.generoRepository.softRemove(genero);
    return { message: `Género con id ${id} eliminado correctamente` };
  }

  async findByIds(ids: number[]): Promise<Genero[]> {
    if (!ids || ids.length === 0) return [];
    const generos = await this.generoRepository.find({
      where: { idGenero: In(ids) },
    });
    if (generos.length !== ids.length) {
      const foundIds = generos.map((g) => g.idGenero);
      const missing = ids.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Los siguientes géneros no existen: ${missing.join(', ')}`,
      );
    }
    return generos;
  }
}
