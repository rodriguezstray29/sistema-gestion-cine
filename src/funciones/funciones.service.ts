import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Funcion } from './entities/funcion.entity';
import { CreateFuncionDto } from './dto/create-funcion.dto';
import { UpdateFuncionDto } from './dto/update-funcion.dto';
import { SalasService } from '../salas/salas.service';
import { PeliculasService } from '../peliculas/peliculas.service';

@Injectable()
export class FuncionesService {
  constructor(
    @InjectRepository(Funcion)
    private readonly funcionRepository: Repository<Funcion>,
    private readonly salasService: SalasService,
    private readonly peliculasService: PeliculasService,
  ) {}

  async create(createFuncionDto: CreateFuncionDto): Promise<Funcion> {
    // Validate foreign keys
    await this.salasService.findOne(createFuncionDto.idSala);
    await this.peliculasService.findOne(createFuncionDto.idPelicula);

    const funcion = this.funcionRepository.create({
      ...createFuncionDto,
      fechaHora: new Date(createFuncionDto.fechaHora),
    });
    return this.funcionRepository.save(funcion);
  }

  async findAll(): Promise<Funcion[]> {
    return this.funcionRepository.find({
      relations: ['sala', 'pelicula'],
      order: { fechaHora: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Funcion> {
    const funcion = await this.funcionRepository.findOne({
      where: { idFuncion: id },
      relations: ['sala', 'pelicula', 'boletos'],
    });
    if (!funcion) {
      throw new NotFoundException(`La función con id ${id} no existe`);
    }
    return funcion;
  }

  async update(id: number, updateFuncionDto: UpdateFuncionDto): Promise<Funcion> {
    const funcion = await this.findOne(id);

    if (updateFuncionDto.idSala) {
      await this.salasService.findOne(updateFuncionDto.idSala);
    }
    if (updateFuncionDto.idPelicula) {
      await this.peliculasService.findOne(updateFuncionDto.idPelicula);
    }

    Object.assign(funcion, {
      ...updateFuncionDto,
      fechaHora: updateFuncionDto.fechaHora
        ? new Date(updateFuncionDto.fechaHora)
        : funcion.fechaHora,
    });
    return this.funcionRepository.save(funcion);
  }

  async remove(id: number): Promise<{ message: string }> {
    const funcion = await this.findOne(id);
    await this.funcionRepository.softRemove(funcion);
    return { message: `Función con id ${id} eliminada correctamente` };
  }
}
