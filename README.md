# Sistema de Gestión de Cine — API REST

Práctica **TAW-251 Desarrollo Web Backend**  
**NestJS + TypeORM + PostgreSQL + Scalar**

API REST para administrar salas, géneros, películas, funciones, clientes y venta de boletos, con autenticación JWT opcional (Passport + Refresh Tokens).

---

## Requisitos previos

| Software | Versión sugerida |
|----------|------------------|
| Node.js | 20 LTS |
| npm | Viene con Node |
| PostgreSQL | 14 o superior |
| Editor | Visual Studio Code |

Comprueba en PowerShell o CMD:

```powershell
node -v
npm -v
psql --version
```

---

## Instalación paso a paso

### 1. Abrir el proyecto

Abre la carpeta `cinema-api` en Visual Studio Code.

### 2. Instalar dependencias

```powershell
cd cinema-api
npm install
```

### 3. Crear la base de datos

En pgAdmin o psql:

```sql
CREATE DATABASE cinema_db;
```

### 4. Configurar variables de entorno

```powershell
copy .env.example .env
```

Edita `.env` y pon tu contraseña real de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=TU_PASSWORD_DE_POSTGRES
DB_DATABASE=cinema_db
DB_SYNCHRONIZE=false
DB_MIGRATIONS_RUN=false
JWT_SECRET=cambia-este-secreto-access
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=cambia-este-secreto-refresh
JWT_REFRESH_EXPIRES_IN=7d
JWT_REFRESH_PEPPER=cambia-este-pepper
PORT=3000
NODE_ENV=development
```

No subas el archivo `.env` a GitHub. Usa `.env.example` como referencia.

### 5. Ejecutar migraciones

```powershell
npm run migration:run
```

### 6. Arrancar la API

```powershell
npm run start:dev
```

| Recurso | URL |
|---------|-----|
| API | http://localhost:3000 |
| Scalar | http://localhost:3000/docs |
| OpenAPI JSON | http://localhost:3000/api-json |

---

## Módulos (PDF TAW-251)

| Módulo | Prefijo | Endpoints |
|--------|---------|-----------|
| Salas | /salas | GET, GET/:id, POST, PATCH, DELETE |
| Géneros | /generos | GET, GET/:id, POST, PATCH, DELETE |
| Películas | /peliculas | CRUD + POST /:id/generos + DELETE /:id/generos/:idGenero |
| Funciones | /funciones | GET, GET/:id, POST, PATCH, DELETE |
| Clientes | /clientes | GET, GET/:id, POST, PATCH, DELETE |
| Boletos | /boletos | GET, GET/:id, POST, PATCH, DELETE |

Reglas de boletos: asiento único por función, rango 1..capacidad, precio por defecto el de la función. Soft delete en todas las entidades.

Relaciones: Sala 1:N Función, Película 1:N Función, Película N:M Género (JoinTable), Función N:M Cliente vía Boleto.

---

## Auth (extra)

- POST /auth/register
- POST /auth/login → access_token + refresh_token
- POST /auth/refresh
- POST /auth/logout

GET públicos. POST/PATCH/DELETE de negocio con JwtAuthGuard (Passport JWT).

---

## Cómo probar en Scalar

1. Abre `http://localhost:3000/docs`.
2. Haz clic en un endpoint (ej. `POST /auth/register`).
3. Presiona el botón **“Test Request”** para abrir el panel de prueba.
4. Edita el body JSON si es necesario.
5. Haz clic en **“Send”** para ejecutar la petición.
6. Para endpoints protegidos, primero usa **“Authorize”** (candado) con el `access_token`.

---

## Scripts disponibles

```powershell
npm run start:dev
npm run build
npm run start:prod
npm run migration:run
npm run migration:show
```

---

## Estructura del proyecto

```
src/
  auth/
  salas/
  generos/
  peliculas/
  funciones/
  clientes/
  boletos/
  common/
  config/
  database/
    migrations/
  main.ts
  app.module.ts
```

Arquitectura: Controller → Service → Repository (TypeORM).

---

## Problemas frecuentes (Windows)

1. password authentication failed → revisa DB_PASSWORD en .env
2. ECONNREFUSED 5432 → inicia el servicio PostgreSQL
3. npm no se reconoce → reinstala Node y reinicia VS Code
4. Puerto 3000 ocupado → cambia PORT en .env

---

## Archivos para subir a GitHub

Incluir:
- `src/`
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `tsconfig.build.json`
- `nest-cli.json`
- `.env.example`
- `.gitignore`
- `README.md`

Excluir (por `.gitignore`):
- `.env`
- `node_modules/`
- `dist/`
- `coverage/`
- logs

No se incluye `.gitattributes` porque no existe en el proyecto.