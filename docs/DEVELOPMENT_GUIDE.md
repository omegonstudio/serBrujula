# SER BRÚJULA — Development Guide

## Estado del repo

| Fase | Contenido | Estado |
|------|-----------|--------|
| A | Docs + Cursor Rules | Completa |
| B | Next.js, Prisma, auth admin, tests base | Completa |
| C | Etapa 1 — web + ecommerce + admin | Completa (TESTING en roadmap) |
| D | Etapa 2 — reservas + Google Calendar | Completa (TESTING en roadmap) |

Antes de escribir código de producto, leé:

1. [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md)
2. [ARCHITECTURE.md](./ARCHITECTURE.md)
3. [DATA_MODEL.md](./DATA_MODEL.md)
4. [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
5. Reglas en `.cursor/rules/` (en especial `10-docs-and-testing.mdc`)

## Requisitos

- Node.js 20+
- pnpm
- Docker (Postgres: `docker compose up -d`, puerto **5434**)
- Integraciones: Mercado Pago, Resend, storage S3, Google Cloud (Calendar)

## Arranque

```bash
docker compose up -d
cp .env.example .env   # solo la primera vez — plantilla maestra
# Completá SEED_ADMIN_PASSWORD (≥12, no uses ChangeMeAdmin123!).
# LOCAL: DATABASE_URL y DIRECT_URL = Docker :5434 (nunca mezclar Supabase en `.env`).
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm exec next dev --turbopack -p 3000
```

Sitio local: http://127.0.0.1:3000  
Admin seed: `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` (**obligatorios** al seed).

### Plantillas de entorno

| Archivo | Uso | ¿Git? |
|---------|-----|-------|
| `.env.example` | Plantilla maestra (todas las vars) | Sí |
| `.env` | Solo Docker local | No |
| `.env.supabase.presentation.local` | CLI contra DB presentation | No |
| `.env.supabase.preview.local` | CLI contra DB preview | No |
| `.env.vercel.production.example` | Import Vercel **Production** | Sí |
| `.env.vercel.preview.example` | Import Vercel **Preview** | Sí |

### Prisma contra un entorno Supabase (sin tocar `.env` Docker)

```bash
# Presentation (migrate / seed) — en una shell dedicada:
set -a && source .env.supabase.presentation.local && set +a
pnpm db:deploy    # usa DIRECT_URL del entorno cargado
pnpm db:seed      # requiere SEED_ADMIN_* en ese mismo entorno

# Preview: source .env.supabase.preview.local  (ADMIN distinto)
```

No uses `migrate reset` / `db push` destructivo en remoto.

### Modos de sitio

- `NEXT_PUBLIC_SITE_MODE=full` (default): ecommerce, MP, reservas; CTA «Reservar online» visible.
- `NEXT_PUBLIC_SITE_MODE=presentation`: demo sin cobros (gates servidor).

Flujo ramas: [GIT_WORKFLOW.md](./GIT_WORKFLOW.md). Supabase migrate+seed OK (2026-11-27). Pendiente importar env a Vercel (Preview primero).

### Supabase (PostgreSQL managed)

La app usa **Prisma + Auth.js**. No Supabase Auth / `service_role` en frontend.

| Entorno | Proyecto | Ref | Región | App |
|----------|----------|-----|--------|-----|
| Vercel Production (`main`) | `serbrujula-presentation` | `cfomrtrkhytmlwjwmfes` | `us-east-2` | `presentation` |
| Vercel Preview (`dev`) | `serbrujula-preview` | `mhzijxwfvissdfgllwsk` | `us-east-2` | `full` |
| Local | Docker `5434` | — | local | `full` |

| Variable | Uso | Supabase |
|----------|-----|----------|
| `DATABASE_URL` | Runtime | Transaction `:6543` + `pgbouncer=true&sslmode=require` |
| `DIRECT_URL` | migrate / seed / Studio | Session `:5432` + `sslmode=require` |

Detalle e import Vercel: [INTEGRATIONS.md](./INTEGRATIONS.md) § Supabase / Vercel env.

Verificar build en ambos modos:

```bash
NEXT_PUBLIC_SITE_MODE=full pnpm build
NEXT_PUBLIC_SITE_MODE=presentation pnpm build
```

### Mercado Pago en local (ngrok)

Para webhooks y `back_urls` hace falta HTTPS público. Procedimiento completo (credenciales Test, Secret signature, actualización de `NEXT_PUBLIC_APP_URL` cuando cambie el túnel): [INTEGRATIONS.md](./INTEGRATIONS.md) § Local con ngrok.

```bash
pnpm exec next dev --turbopack -p 3000
ngrok http 3000
# NEXT_PUBLIC_APP_URL=https://xxxx.ngrok-free.app  (+ reiniciar Next)
```

Sin `MERCADOPAGO_ACCESS_TOKEN` la app usa modo MANUAL (E2E).

## Flujo de trabajo

1. Actualizar [TASK_TRACKER.md](./TASK_TRACKER.md) al empezar/terminar.
2. Lógica de negocio en `src/modules/*` (no en JSX de presentación).
3. Migraciones Prisma para todo cambio de schema.
4. Tests del cambio (unit / integration / E2E según tipo).
5. Cumplir el **gate de cierre** (abajo). No marcar COMPLETED sin pruebas **ejecutadas**.

## Gate de cierre (obligatorio)

Una tarea solo puede marcarse DONE / COMPLETED cuando:

- [ ] Implementación terminada
- [ ] Validaciones implementadas
- [ ] Tests correspondientes creados
- [ ] Tests ejecutados correctamente
- [ ] Regresiones verificadas (módulos afectados)
- [ ] Lint/build correctos si hubo cambios en `src/`
- [ ] Documentación afectada actualizada
- [ ] `TASK_TRACKER.md` actualizado
- [ ] `ROADMAP.md` actualizado cuando corresponda

Si falta algo: dejar `TESTING`, `IN_PROGRESS` o `BLOCKED`.  
Nunca cerrar solo porque “se ve bien” o pasó una prueba manual aislada.

### Matriz cambio → documentación

| Cambio | Documento |
|--------|-----------|
| Base de datos / entidades | [DATA_MODEL.md](./DATA_MODEL.md) |
| Arquitectura / módulos | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| MP, Google, Resend, S3 | [INTEGRATIONS.md](./INTEGRATIONS.md) |
| UI / tokens / craft | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| Alcance o estado de etapa | [ROADMAP.md](./ROADMAP.md) |
| Progreso de tareas | [TASK_TRACKER.md](./TASK_TRACKER.md) |
| Proceso / arranque / gates | Este archivo |
| Visión / principios | [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) |

No hace falta tocar todos los docs en cada tarea: sí revisar cuáles aplican.

### Resumen final obligatorio (al cerrar)

1. Qué se implementó  
2. Qué archivos se modificaron  
3. Qué tests se agregaron  
4. Qué tests se ejecutaron  
5. Resultado de los tests  
6. Resultado del build (o N/A si no hubo cambios en `src/`)  
7. Qué documentación se actualizó  
8. Qué tareas quedan pendientes  

No afirmar que un test pasó si no se ejecutó.

## Testing

### Tipos

- **Unit:** reglas, cálculos, validaciones, slots, precios, estados.
- **Integration:** Prisma, transacciones, webhooks, pagos, Calendar, mail, storage (con mocks).
- **E2E:** compra; reserva → pago → confirmación; flujos admin críticos.

### Integraciones externas

Mockear Mercado Pago, Google Calendar, Resend y S3. Cubrir éxito y fallo.  
Sin credenciales reales en tests. Preferir helpers/mocks bajo `tests/`.

### Comandos de verificación

```bash
pnpm test
pnpm test:e2e
pnpm lint
pnpm build
```

`pnpm build` usa `NODE_OPTIONS=--max-old-space-size=8192` (el typecheck de Next + deps tipadas grandes — p. ej. `googleapis` — suele OOM con el heap por defecto ~2 GB).

## Variables de entorno

Plantilla maestra: [`.env.example`](../.env.example). Esquema Zod: `src/lib/env.ts` (lazy; Auth/Prisma siguen exigiendo secretos reales).

### Importar a Vercel (Production ≠ Preview)

1. Completar **fuera de Git** una copia de [`.env.vercel.preview.example`](../.env.vercel.preview.example) y otra de [`.env.vercel.production.example`](../.env.vercel.production.example) (passwords/tokens reales).
2. Dashboard Vercel → Project → Settings → Environment Variables.
3. **Preview primero:** cargar vars del archivo preview con scope **Preview** (y branch `dev` si el UI lo permite). `NEXT_PUBLIC_*` deben existir en ese scope **antes** del build.
4. Smoke del deploy Preview.
5. **Production después:** cargar vars del archivo production con scope **Production** únicamente. `SITE_MODE=presentation`, DB presentation, `AUTH_SECRET` distinto.
6. No copiar el mismo `DATABASE_URL` / `AUTH_SECRET` entre scopes.

Layouts `force-dynamic`: el build no consulta DB; runtime sí necesita `DATABASE_URL`.

## Convenciones

- TypeScript estricto; evitar `any`.
- Server Components por defecto; `"use client"` solo con justificación.
- Validación Zod en frontera servidor.
- Errores de dominio tipados (`src/lib/errors.ts`).
- Datos demo claramente marcados.

## Referencia visual YAMI

`/home/titin/Documentos/omegon/00-OMEGON/00-proyectos/YAMI/00 - codigo/front/yamila-velay-landing/` — solo craft visual. Ver [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).
