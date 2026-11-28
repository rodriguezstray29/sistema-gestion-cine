import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check' })
  getHello() {
    return {
      message: 'Sistema de Gestión de Cine API',
      docs: '/docs',
      version: '1.0',
    };
  }
}
