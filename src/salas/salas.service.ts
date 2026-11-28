import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sala } from './entities/sala.entity';
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';

@Injectable()
export class SalasService {
  constructor(
    @InjectRepository(Sala)
    private readonly salaRepository: Repository<Sala>,
  ) {}

  async create(createSalaDto: CreateSalaDto): Promise<Sala> {
    const sala = this.salaRepository.create(createSalaDto);
    return this.salaRepository.save(sala);
  }

  async findAll(): Promise<Sala[]> {
    return this.salaRepository.find({
      order: { idSala: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Sala> {
    const sala = await this.salaRepository.findOne({
      where: { idSala: id },
      relations: ['funciones'],
    });
    if (!sala) {
      throw new NotFoundException(`La sala con id ${id} no existe`);
    }
    return sala;
  }

  async update(id: number, updateSalaDto: UpdateSalaDto): Promise<Sala> {
    const sala = await this.findOne(id);
    Object.assign(sala, updateSalaDto);
    return this.salaRepository.save(sala);
  }

  async remove(id: number): Promise<{ message: string }> {
    const sala = await this.findOne(id);
    await this.salaRepository.softRemove(sala);
    return { message: `Sala con id ${id} eliminada correctamente` };
  }
}
