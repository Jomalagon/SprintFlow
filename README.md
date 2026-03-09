# SprintFlow - Gestión Ágil de Proyectos

Herramienta minimalista para equipos ágiles pequeños (2 QA, 2 DEV, 1 PO).

## Stack
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS + dnd-kit + Zustand + React Query
- **Backend**: Node.js + Express + TypeScript + MongoDB + Socket.io

## Requisitos previos
- Node.js 18+
- MongoDB corriendo en localhost:27017

## Instalación y arranque

### 1. Instalar dependencias

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configurar backend

```bash
cd backend
cp .env.example .env
# Editar .env si tu MongoDB tiene otra URL
```

### 3. Poblar con datos de ejemplo

```bash
cd backend
npm run seed
```

### 4. Iniciar ambos servidores

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm run dev
```

Abre **http://localhost:5173**

---

## Equipo de ejemplo (seed)

| Nombre           | Rol | Email              |
|------------------|-----|--------------------|
| Ana García       | PO  | ana@team.com       |
| Carlos López     | DEV | carlos@team.com    |
| Diana Martínez   | DEV | diana@team.com     |
| Eduardo Ruiz     | QA  | eduardo@team.com   |
| Fernanda Torres  | QA  | fernanda@team.com  |

## Flujo de trabajo

1. **PO** crea tarjetas en Gherkin desde Backlog
2. En **Planning**: PO mueve tarjetas al Sprint activo
3. **DEV** toma una tarjeta y la mueve a "Dev"
4. Al terminar, DEV la mueve a "QA"
5. **QA** valida criterios y mueve a "Done" (o devuelve a Dev)
6. Al cerrar el sprint: tarjetas en Done van al Historial, se crea Sprint siguiente automáticamente

## Estructura de columnas (Kanban)

```
Backlog → Sprint → Dev → QA → UAT → Done
```

## API Endpoints

| Método | Ruta                           | Descripción              |
|--------|--------------------------------|--------------------------|
| GET    | /api/sprints                   | Listar sprints           |
| POST   | /api/sprints                   | Crear sprint             |
| PUT    | /api/sprints/:id/close         | Cerrar sprint            |
| GET    | /api/tasks                     | Listar tareas            |
| POST   | /api/tasks                     | Crear tarea              |
| PUT    | /api/tasks/:id/move            | Mover entre columnas     |
| GET    | /api/tasks/backlog             | Tareas sin sprint        |
| POST   | /api/tasks/:id/add-to-sprint   | Agregar al sprint        |
| GET    | /api/history                   | Historial de completadas |
| GET    | /api/users                     | Listar equipo            |
