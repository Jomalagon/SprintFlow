# SprintFlow — CLAUDE.md

Guía de desarrollo para Claude Code. Este archivo se carga automáticamente en cada sesión.

## Descripción del proyecto

Herramienta de gestión de proyectos ágiles minimalista que reemplaza Jira para equipos pequeños (2 QA, 2 DEV, 1 PO). Implementación full-stack con tablero Kanban, formato Gherkin, drag & drop y tiempo real.

## Stack técnico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite + TailwindCSS |
| UI Components | shadcn/ui + Radix UI + HugeIcons + Figtree font |
| Estado global | Zustand |
| Data fetching | React Query (TanStack) — stale time 1 min |
| Drag & drop | dnd-kit (optimistic updates) |
| Navegación | React Router v6 |
| Backend | Node.js + Express + TypeScript |
| Base de datos | MongoDB + Mongoose |
| Tiempo real | Socket.io |
| Validación | Zod |

## Puertos

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **MongoDB**: localhost:27017/sprintflow

## Comandos esenciales

```bash
# Levantar backend (desde /backend)
npm run dev

# Levantar frontend (desde /frontend)
npm run dev

# Poblar base de datos con datos de ejemplo
cd backend && npm run seed

# Instalar todas las dependencias
cd backend && npm install
cd frontend && npm install
```

## Estructura de directorios

```
/Jira
├── CLAUDE.md               ← este archivo
├── README.md
├── backend/
│   ├── src/
│   │   ├── server.ts           ← entry point + Socket.io
│   │   ├── config/database.ts  ← conexión MongoDB
│   │   ├── models/             ← Task, Sprint, User, TaskHistory
│   │   ├── controllers/        ← lógica de negocio
│   │   ├── routes/             ← endpoints REST
│   │   ├── middleware/         ← errorHandler, validation
│   │   ├── types/index.ts      ← tipos compartidos
│   │   └── scripts/seed.ts     ← datos de prueba
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── index.css           ← TailwindCSS + shadcn tokens + Figtree
        ├── types/index.ts      ← interfaces TypeScript
        ├── services/
        │   ├── api.ts          ← todos los llamados HTTP
        │   └── websocket.ts    ← cliente Socket.io
        ├── store/useAppStore.ts ← Zustand (activeSprint, modals, selectedTask)
        ├── hooks/
        │   ├── useSprints.ts
        │   ├── useTasks.ts     ← incluye useBacklog()
        │   └── useUsers.ts
        ├── components/
        │   ├── Common/         ← Sidebar, Modal, Badge, Avatar
        │   ├── Board/          ← TaskCard, BoardColumn, CreateTaskModal, TaskDetail
        │   └── Sprint/         ← SprintHeader (selector + cierre de sprint)
        └── pages/
            ├── SprintBoard.tsx  ← tablero principal con DndContext
            ├── Backlog.tsx
            └── History.tsx
```

## Modelo de datos

### Task
```typescript
{
  _id, title, description,  // description en formato Gherkin
  type: 'Feature' | 'Bug' | 'Task' | 'Enhancement',
  priority: 'Crítica' | 'Alta' | 'Media' | 'Baja',
  status: 'Backlog' | 'Sprint' | 'Dev' | 'QA' | 'UAT' | 'Done',
  assignee: UserId | null,
  sprint: SprintId | null,
  linkedTasks: TaskId[],
  criteria: string[],    // criterios de aceptación
  labels: string[],
  order: number,
  completedAt: Date | null,
  createdAt, updatedAt
}
```

### Sprint
```typescript
{
  _id, name,
  startDate, endDate,
  status: 'Activo' | 'Cerrado',
  tasks: TaskId[],
  closedAt: Date | null
}
```

### User
```typescript
{
  _id, name, email,
  role: 'PO' | 'DEV' | 'QA',
  avatar: string
}
```

## API endpoints

```
GET    /api/health
GET    /api/sprints
POST   /api/sprints
GET    /api/sprints/:id
PUT    /api/sprints/:id
PUT    /api/sprints/:id/close      ← cierra sprint + auto-crea siguiente

GET    /api/tasks?sprintId=&status=&type=&priority=&assignee=
POST   /api/tasks
GET    /api/tasks/backlog          ← tareas sin sprint
GET    /api/tasks/:id
PUT    /api/tasks/:id
PUT    /api/tasks/:id/move         ← mover entre columnas (registra historial)
DELETE /api/tasks/:id
POST   /api/tasks/:id/link
POST   /api/tasks/:taskId/add-to-sprint

GET    /api/history
GET    /api/history/sprint/:sprintId

GET    /api/users
POST   /api/users
```

## Eventos WebSocket

| Evento | Dirección | Descripción |
|--------|-----------|-------------|
| `task:created` | server → client | Nueva tarea creada |
| `task:updated` | server → client | Tarea actualizada |
| `task:moved` | server → client | Tarea movida de columna |
| `task:deleted` | server → client | Tarea eliminada |
| `sprint:created` | server → client | Nuevo sprint |
| `sprint:closed` | server → client | Sprint cerrado + nuevo creado |
| `join-board` | client → server | Unirse a sala de un sprint |

## Comportamiento de cierre de sprint

Al llamar `PUT /api/sprints/:id/close`:
1. Sprint actual → status: `Cerrado`, closedAt: now
2. Tareas no en `Done` → status: `Backlog`, sprint: null
3. Se crea automáticamente el siguiente sprint con la misma duración
4. El nombre se incrementa numéricamente (Sprint 1 → Sprint 2)

## Colores por tipo de tarea

| Tipo | Color | Tailwind |
|------|-------|---------|
| Feature | Azul | `blue-500` |
| Bug | Rojo | `red-500` |
| Task | Ámbar | `amber-500` |
| Enhancement | Esmeralda | `emerald-500` |

## Indicadores de prioridad

| Prioridad | Punto de color |
|-----------|----------------|
| Crítica | `red-500` |
| Alta | `orange-500` |
| Media | `yellow-400` |
| Baja | `slate-500` |

## Variables de entorno (backend)

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/sprintflow
JWT_SECRET=your-super-secret-jwt-key-change-in-production
CLIENT_URL=http://localhost:5173
```

## Convenciones de código

- Componentes: PascalCase, archivos `.tsx`
- Hooks: camelCase con prefijo `use`, archivos `.ts`
- Tipos compartidos en `src/types/index.ts`
- Todos los API calls centralizados en `src/services/api.ts`
- Estado global solo en Zustand (`useAppStore`) — no prop drilling
- React Query para datos remotos, Zustand para estado UI
- Optimistic updates en `moveTask` (drag & drop fluido)

## Datos de ejemplo (seed)

El script `backend/src/scripts/seed.ts` limpia la BD y crea:
- 5 usuarios: Ana García (PO), Carlos López (DEV), Diana Martínez (DEV), Eduardo Ruiz (QA), Fernanda Torres (QA)
- Sprint 1 activo (2 semanas desde hoy)
- 6 tareas distribuidas en distintas columnas

## Notas importantes

- El alias `@/*` mapea a `./src/*` (configurado en tsconfig + vite)
- La fuente Figtree se importa desde `@fontsource-variable/figtree`
- `shadcn/tailwind.css` provee los tokens CSS en `index.css`
- MongoDB requiere estar corriendo antes de iniciar el backend
- El frontend hace proxy de `/api` → `http://localhost:3001` (vite.config.ts)
- No hay autenticación implementada (JWT preparado pero no activo)
