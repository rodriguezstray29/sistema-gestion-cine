import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión de Cine')
    .setDescription(
      'API REST para administrar salas, películas, funciones y venta de boletos. ' +
        'Desarrollado con NestJS + TypeORM + PostgreSQL.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Salas', 'Gestión de salas del cine')
    .addTag('Géneros', 'Gestión de géneros de películas')
    .addTag('Películas', 'Gestión de películas y asignación de géneros')
    .addTag('Funciones', 'Programación de funciones')
    .addTag('Clientes', 'Gestión de clientes')
    .addTag('Boletos', 'Venta y gestión de boletos')
    .addTag('Auth', 'Autenticación JWT (opcional)')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Scalar documentation UI
  app.use(
    '/docs',
    apiReference({
      content: document,
      layout: 'modern',
      theme: 'bluePlanet',
      darkMode: true,
      forceDarkModeState: 'dark',
      showSidebar: true,
      hideDarkModeToggle: true,
      metaData: {
        title: 'Sistema de Gestión de Cine - API',
        description: 'Documentación oficial de la API',
      },
      ...({
        hideClientButton: true,
        hideDeployButton: true,
        agent: { disabled: true },
      } as any),
      customCss: `
        a[href*="scalar.com"],
        [class*="powered-by"],
        [class*="scalar-client"],
        [class*="promo"],
        [class*="banner"],
        [class*="deploy"],
        [class*="waitlist"],
        [class*="cloud"],
        [data-testid*="deploy"],
        [data-testid*="waitlist"],
        form:has(input[type="email"]),
        div:has(> input[type="email"]),
        button:has-text("Join Waitlist"),
        .scalar-ai-button,
        [data-testid="ai-button"],
        [class*="ai-writer"],
        [class*="ask-ai"] {
          display: none !important;
        }
      `,
    }),
  );

  // Also keep classic Swagger UI / JSON available
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Scalar docs available at: http://localhost:${port}/docs`);
  console.log(`📄 OpenAPI JSON at: http://localhost:${port}/api-json`);
}
bootstrap();
