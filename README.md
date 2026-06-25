# IF ERP

Aplicacion web principal de InflightOS. Es el ERP operativo donde los usuarios gestionan clientes, oportunidades, proyectos, misiones, lotes de medios, entregables, solicitudes de factura, sesiones, acceso e integraciones de proyecto.

## Que Hace

- Provee la interfaz autenticada para operar los dominios principales del negocio.
- Consume `if-backend-main` mediante un cliente HTTP tipado.
- Mantiene sesion web con access token en cliente y refresh token por cookie HTTP-only.
- Usa React Query para consultas, cache, mutaciones e invalidaciones.
- Valida respuestas y contratos API con Zod.
- Incluye un design system interno y paginas de validacion visual/e2e.

## Estructura Del Proyecto

```text
src/
  app/                         # Rutas Next.js App Router
    (public)/login/            # Login publico
    (protected)/               # Rutas autenticadas
      dashboard/
      clients/
      opportunities/
      projects/
      missions/
      media-batches/
      deliverables/
      invoice-requests/
      administration/access/
      settings/sessions/
    design-system/             # Ruta interna del sistema de diseno
    providers.tsx              # React Query + bootstrap de sesion
    layout.tsx                 # Layout raiz
    globals.css                # Estilos globales
  components/                  # UI reutilizable, forms, feedback, shell y layout
  config/                      # Variables publicas validadas
  lib/                         # React Query, helpers de dominio y utilidades
  modules/                     # Funcionalidad por dominio
    administration/
    auth/
    brain/
    clients/
    dashboard/
    deliverables/
    design-system/
    finance/
    image-ops/
    missions/
    opportunities/
    organizations/
    projects/
    scrum/
    session/
  services/api/                # API client, contratos, errores y refresh coordinator
  stores/                      # Estado cliente con Zustand
tests/                         # Playwright e2e y visual
```

## Rutas Principales

- `/login`: autenticacion.
- `/dashboard`: vista general operativa.
- `/clients`: clientes.
- `/opportunities`: oportunidades comerciales.
- `/projects`: proyectos y Project OS.
- `/projects/[projectId]`: detalle de proyecto.
- `/projects/[projectId]/documentation`: documentacion del proyecto.
- `/projects/[projectId]/backlog`: backlog.
- `/projects/[projectId]/scrum`: scrum del proyecto.
- `/projects/[projectId]/team`: equipo.
- `/projects/[projectId]/activity`: actividad.
- `/projects/[projectId]/roadmap`: roadmap.
- `/projects/[projectId]/integrations`: integraciones del proyecto.
- `/missions` y `/missions/[missionId]`: misiones.
- `/media-batches`: lotes de medios.
- `/deliverables`: entregables.
- `/invoice-requests`: solicitudes de factura.
- `/administration/access`: roles, permisos y asignaciones.
- `/settings/sessions`: sesiones.
- `/design-system`: referencia interna de componentes y patrones visuales.

## Patrones De Diseno

- App Router con grupos `(public)` y `(protected)` para separar rutas publicas y autenticadas.
- `ProtectedSessionGate` como frontera de sesion para rutas privadas.
- Services por dominio para encapsular llamadas a API.
- Hooks por dominio para integrar services con React Query.
- Contratos Zod para validar datos de entrada desde el backend.
- Store Zustand para estado de sesion y tokens.
- Refresh single-flight para evitar carreras cuando varias requests reciben `401`.
- Componentes de presentacion reutilizables con CSS Modules.
- Separacion por dominio dentro de `src/modules` para evitar mezclar vistas, hooks y services entre areas.
- Design system interno con tokens, componentes, secciones de referencia y pruebas visuales.

## Tecnologias

- Next.js 16 con App Router.
- React 19.
- TypeScript.
- React Query 5.
- Zustand 5.
- Zod 4.
- CSS Modules.
- `@dnd-kit` para interacciones drag and drop.
- `lucide-react` para iconografia.
- Vitest y Testing Library.
- Playwright para e2e y pruebas visuales.
- ESLint con configuracion de Next.js.

## Configuracion

Variable publica requerida:

- `NEXT_PUBLIC_API_BASE_URL`: URL base de `if-backend-main`. El API client construye URLs como `/api/v1/...` sobre esa base.

Ejemplo local:

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:7000
```

Para pruebas manuales de autenticacion, usar el mismo hostname en frontend y backend. No mezclar `localhost` y `127.0.0.1` en la misma sesion del navegador porque afecta el comportamiento de cookies.

## Comandos

```bash
yarn install
yarn dev
yarn build
yarn start
yarn lint
yarn typecheck
yarn test
yarn test:watch
yarn test:e2e
yarn test:visual
yarn test:e2e:product
yarn test:e2e:product:real
```

## Flujo De Desarrollo

1. Levantar `if-backend-main` y MongoDB.
2. Definir `NEXT_PUBLIC_API_BASE_URL` apuntando al backend.
3. Ejecutar `yarn dev`.
4. Desarrollar vistas en `src/modules/<dominio>` y rutas en `src/app`.
5. Validar con `yarn lint`, `yarn typecheck` y `yarn test`.
6. Ejecutar Playwright cuando se modifiquen flujos de usuario, navegacion o contratos con backend.

## Relacion Con Otros Proyectos

- Consume `if-backend-main`.
- Usa patrones compartidos con `if-connectors-web` para sesion, API client, React Query y componentes.
- Se documenta visual y estrategicamente en `if-presentation`.
- Es indexado por `graphify-if` para navegacion arquitectonica e impacto de cambios.
