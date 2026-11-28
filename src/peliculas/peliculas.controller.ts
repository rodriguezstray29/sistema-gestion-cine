import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PeliculasService } from './peliculas.service';
import { CreatePeliculaDto } from './dto/create-pelicula.dto';
import { UpdatePeliculaDto } from './dto/update-pelicula.dto';
import { AssignGenerosDto } from './dto/assign-generos.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Películas')
@Controller('peliculas')
export class PeliculasController {
  constructor(private readonly peliculasService: PeliculasService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Crear una película. Puede recibir idGeneros opcional',
  })
  @ApiResponse({ status: 201, description: 'Película creada' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Uno o más géneros no existen' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  create(@Body() createPeliculaDto: CreatePeliculaDto) {
    return this.peliculasService.create(createPeliculaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las películas (incluye sus géneros)' })
  @ApiResponse({ status: 200, description: 'Lista de películas' })
  findAll() {
    return this.peliculasService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener una película por id (incluye géneros y funciones)',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Película encontrada' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.peliculasService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar los datos de una película' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Película actualizada' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePeliculaDto: UpdatePeliculaDto,
  ) {
    return this.peliculasService.update(id, updatePeliculaDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar una película (borrado lógico)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Película eliminada' })
  @ApiResponse({ status: 404, description: 'Película no encontrada' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.peliculasService.remove(id);
  }

  @Post(':id/generos')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Asignar uno o más géneros a la película' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Géneros asignados' })
  @ApiResponse({ status: 404, description: 'Película o género no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  assignGeneros(
    @Param('id', ParseIntPipe) id: number,
    @Body() assignGenerosDto: AssignGenerosDto,
  ) {
    return this.peliculasService.assignGeneros(id, assignGenerosDto.idGeneros);
  }

  @Delete(':id/generos/:idGenero')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Quitar un género de la película' })
  @ApiParam({ name: 'id', type: Number })
  @ApiParam({ name: 'idGenero', type: Number })
  @ApiResponse({ status: 200, description: 'Género quitado' })
  @ApiResponse({ status: 404, description: 'Película o género no encontrado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  removeGenero(
    @Param('id', ParseIntPipe) id: number,
    @Param('idGenero', ParseIntPipe) idGenero: number,
  ) {
    return this.peliculasService.removeGenero(id, idGenero);
  }
}
