import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Boleto } from './entities/boleto.entity';
import { CreateBoletoDto } from './dto/create-boleto.dto';
import { UpdateBoletoDto } from './dto/update-boleto.dto';
import { FuncionesService } from '../funciones/funciones.service';
import { ClientesService } from '../clientes/clientes.service';
import { DatabaseContextService } from '../common/context/database-context.service';

@Injectable()
export class BoletosService {
  constructor(
    @InjectRepository(Boleto)
    private readonly boletoRepository: Repository<Boleto>,
    private readonly funcionesService: FuncionesService,
    private readonly clientesService: ClientesService,
    private readonly dbContext: DatabaseContextService,
  ) {}

  private async validateSeat(
    idFuncion: number,
    numeroAsiento: number,
    excludeBoletoId?: number,
  ): Promise<{ funcion: any; precio: number }> {
    const funcion = await this.funcionesService.findOne(idFuncion);

    // Check capacity
    if (numeroAsiento < 1 || numeroAsiento > funcion.sala.capacidad) {
      throw new BadRequestException(
        `El número de asiento ${numeroAsiento} está fuera del rango permitido (1-${funcion.sala.capacidad}) para la sala "${funcion.sala.nombre}"`,
      );
    }

    // Check seat already sold for this function
    const query = this.boletoRepository
      .createQueryBuilder('boleto')
      .where('boleto.idFuncion = :idFuncion', { idFuncion })
      .andWhere('boleto.numeroAsiento = :numeroAsiento', { numeroAsiento })
      .andWhere('boleto.eliminadoEn IS NULL');

    if (excludeBoletoId) {
      query.andWhere('boleto.idBoleto != :excludeBoletoId', { excludeBoletoId });
    }

    const existing = await query.getOne();
    if (existing) {
      throw new BadRequestException(
        `El asiento ${numeroAsiento} ya está vendido para la función con id ${idFuncion}`,
      );
    }

    return { funcion, precio: Number(funcion.precio) };
  }

  async create(createBoletoDto: CreateBoletoDto): Promise<Boleto> {
    const { idFuncion, idCliente, numeroAsiento, precioPagado } = createBoletoDto;

    // Validate client exists
    await this.clientesService.findOne(idCliente);

    // Validate seat and get function price
    const { precio } = await this.validateSeat(idFuncion, numeroAsiento);

    // Transacción + set_config para que el trigger de auditoría vea el JWT
    return this.dbContext.runWithUser(async (manager) => {
      const repo = manager.getRepository(Boleto);
      const boleto = repo.create({
        idFuncion,
        idCliente,
        numeroAsiento,
        precioPagado: precioPagado !== undefined ? precioPagado : precio,
      });
      return repo.save(boleto);
    });
  }

  async findAll(): Promise<Boleto[]> {
    return this.boletoRepository.find({
      relations: ['funcion', 'cliente'],
      order: { idBoleto: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Boleto> {
    const boleto = await this.boletoRepository.findOne({
      where: { idBoleto: id },
      relations: ['funcion', 'cliente'],
    });
    if (!boleto) {
      throw new NotFoundException(`El boleto con id ${id} no existe`);
    }
    return boleto;
  }

  async update(id: number, updateBoletoDto: UpdateBoletoDto): Promise<Boleto> {
    const boleto = await this.findOne(id);

    if (updateBoletoDto.numeroAsiento !== undefined) {
      await this.validateSeat(
        boleto.idFuncion,
        updateBoletoDto.numeroAsiento,
        boleto.idBoleto,
      );
      boleto.numeroAsiento = updateBoletoDto.numeroAsiento;
    }

    if (updateBoletoDto.precioPagado !== undefined) {
      boleto.precioPagado = updateBoletoDto.precioPagado;
    }

    return this.dbContext.runWithUser(async (manager) => {
      return manager.getRepository(Boleto).save(boleto);
    });
  }

  async remove(id: number): Promise<{ message: string }> {
    const boleto = await this.findOne(id);
    await this.dbContext.runWithUser(async (manager) => {
      await manager.getRepository(Boleto).softRemove(boleto);
    });
    return { message: `Boleto con id ${id} anulado correctamente` };
  }
}
