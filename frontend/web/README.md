# MEDISTA — Panel web

Panel web de MEDISTA para el personal médico y administrativo. Construido con Angular 20 (standalone), Angular Material y Tailwind CSS 4.

La visión general del sistema está en el [README principal](../../README.md).

## Requisitos

- Node.js 20.19+, 22.12+ o 24
- npm 10+
- El backend corriendo en `http://localhost:8000` (ver [cómo levantarlo](../../README.md#backend))

## Desarrollo

```bash
npm ci
npm start
```

Abre `http://localhost:4200`. La página se recarga al guardar cambios.

### Proxy hacia la API

El navegador solo habla con `localhost:4200`; `ng serve` reenvía todo lo que empieza con `/api` al backend, según [`proxy.conf.json`](proxy.conf.json). Por eso los servicios usan rutas relativas (`/api/v1/...`), nunca `http://localhost:8000`.

## Estructura

```
src/app/
├── core/        # servicios, modelos, guards e interceptores
├── shared/      # componentes y pipes reutilizables
└── features/    # pantallas por módulo (auth, patients, dashboard...)
```

Los archivos se nombran en kebab-case (`login-request.ts`).

## Comandos

| Comando | Qué hace |
| ------- | -------- |
| `npm start` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist/web/browser` |
| `npm test` | Tests unitarios en modo watch (Jasmine + Karma) |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Tests unitarios, una sola pasada |

## Documentación relacionada

- [Design system](../../docs/03-DESIGN/DESIGN_SYSTEM.md)
- [Contrato de la API](../../docs/03-DESIGN/API_CONTRACT_SPECIFICATIONS.md)
