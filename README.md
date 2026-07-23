# tfm-greenhouse-frontend

Aplicación frontend (Angular) del TFM **Plataforma de Simulación IoT para Invernaderos Inteligentes**.

Consume la API REST expuesta por el backend `tfm-greenhouse-simulator` (FastAPI) y ofrece una
interfaz gráfica para visualizar sensores en tiempo real, ejecutar simulaciones con estrategias
predefinidas, comparar resultados entre escenarios y construir estrategias personalizadas.

## Stack

- Angular 19 (standalone components, signals, sin NgModules)
- TypeScript estricto
- Angular Material
- ng2-charts (Chart.js)
- RxJS
- SCSS
- Arquitectura **Clean Architecture** en 4 capas: `domain`, `application`, `infrastructure`, `presentation`

## Requisitos previos

- Node.js 20.x o superior
- npm 10.x o superior
- El backend corriendo en `http://localhost:8000` (ver repositorio `tfm-greenhouse-simulator`).
  CORS ya está habilitado en el backend para `http://localhost:4200`.

## Instalación

```bash
npm install
```

## Arranque en desarrollo

```bash
npm start
```

La aplicación se sirve en `http://localhost:4200`. El recargado automático está activado.

## Build de producción

```bash
npm run build
```

El artefacto se genera en `dist/tfm-greenhouse-frontend/`.

## Tests

```bash
npm test
```

## Configuración

La URL base de la API se define en `src/environments/environment.ts` (`apiUrl`).
Cualquier infraestructura que dialogue con el backend debe leerla desde ahí — nunca hardcodear URLs.

## Estructura (Clean Architecture)

```
src/app/
├── domain/            # entidades, value objects e interfaces (abstract class) — sin Angular
├── application/       # casos de uso y DTOs — orquesta repositorios
├── infrastructure/    # implementaciones HTTP, mappers JSON↔entidad, interceptors, DI providers
└── presentation/      # componentes, páginas, layout, rutas
```

Regla de dependencia: `Presentation → Application → Domain ← Infrastructure`.
