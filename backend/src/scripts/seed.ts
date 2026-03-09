import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User';
import Sprint from '../models/Sprint';
import Task from '../models/Task';

const seed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sprintflow';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Sprint.deleteMany({});
  await Task.deleteMany({});

  const users = await User.insertMany([
    { name: 'Ana García', email: 'ana@team.com', role: 'PO', avatar: '' },
    { name: 'Carlos López', email: 'carlos@team.com', role: 'DEV', avatar: '' },
    { name: 'Diana Martínez', email: 'diana@team.com', role: 'DEV', avatar: '' },
    { name: 'Eduardo Ruiz', email: 'eduardo@team.com', role: 'QA', avatar: '' },
    { name: 'Fernanda Torres', email: 'fernanda@team.com', role: 'QA', avatar: '' }
  ]);
  console.log('Users created:', users.length);

  const now = new Date();
  const sprint = await Sprint.create({
    name: 'Sprint 1',
    startDate: now,
    endDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
    status: 'Activo'
  });
  console.log('Sprint created:', sprint.name);

  const sampleTasks = [
    {
      title: 'Implementar autenticación de usuarios',
      description: `Given que el usuario tiene credenciales válidas\nWhen ingresa su email y contraseña\nThen debe iniciar sesión y ver el dashboard principal`,
      type: 'Feature',
      priority: 'Alta',
      status: 'Dev',
      sprint: sprint._id,
      assignee: users[1]._id,
      criteria: ['El token JWT debe expirar en 24 horas', 'Debe existir validación de email', 'El password debe estar encriptado'],
      labels: ['auth', 'seguridad']
    },
    {
      title: 'Corregir bug en drag & drop móvil',
      description: `Given que el usuario está en un dispositivo móvil\nWhen intenta arrastrar una tarjeta entre columnas\nThen la tarjeta debe moverse correctamente sin errores`,
      type: 'Bug',
      priority: 'Crítica',
      status: 'Sprint',
      sprint: sprint._id,
      assignee: users[2]._id,
      criteria: ['Funciona en iOS Safari', 'Funciona en Android Chrome'],
      labels: ['mobile', 'ux']
    },
    {
      title: 'Agregar filtros al tablero Kanban',
      description: `Given que el usuario está viendo el tablero\nWhen selecciona un filtro por asignado o tipo\nThen solo se muestran las tarjetas que coinciden`,
      type: 'Enhancement',
      priority: 'Media',
      status: 'Backlog',
      sprint: sprint._id,
      assignee: null,
      criteria: ['Filtro por asignado', 'Filtro por tipo de tarea', 'Filtro por prioridad'],
      labels: ['ux', 'filtros']
    },
    {
      title: 'Documentar API endpoints',
      description: `Given que el equipo necesita integrar el API\nWhen revisa la documentación Swagger\nThen encuentra todos los endpoints con ejemplos`,
      type: 'Task',
      priority: 'Baja',
      status: 'QA',
      sprint: sprint._id,
      assignee: users[3]._id,
      criteria: ['Todos los endpoints documentados', 'Ejemplos de request/response'],
      labels: ['docs']
    },
    {
      title: 'Vista de métricas por sprint',
      description: `Given que el PO quiere ver el progreso del equipo\nWhen accede a la vista de métricas\nThen ve las tarjetas completadas y la velocidad del sprint`,
      type: 'Feature',
      priority: 'Media',
      status: 'Backlog',
      sprint: null,
      assignee: null,
      criteria: ['Gráfico de burndown', 'Velocidad por sprint', 'Tarjetas completadas vs planificadas'],
      labels: ['métricas', 'dashboard']
    },
    {
      title: 'Notificaciones de cambio de estado',
      description: `Given que una tarjeta cambia de estado\nWhen el cambio es relevante para un miembro del equipo\nThen recibe una notificación en tiempo real`,
      type: 'Feature',
      priority: 'Baja',
      status: 'Backlog',
      sprint: null,
      assignee: null,
      criteria: ['Notificación por WebSocket', 'Badge de notificaciones no leídas'],
      labels: ['notificaciones', 'realtime']
    }
  ];

  const tasks = await Task.insertMany(sampleTasks);
  const sprintTaskIds = tasks.filter(t => t.sprint).map(t => t._id);
  await Sprint.findByIdAndUpdate(sprint._id, { tasks: sprintTaskIds });

  console.log('Tasks created:', tasks.length);
  console.log('\nSeed completed successfully!');
  console.log('\nTeam members:');
  users.forEach(u => console.log(` - ${u.name} (${u.role}): ${u.email}`));
  console.log('\nActive sprint: Sprint 1');
  console.log('Run the app: npm run dev');

  await mongoose.disconnect();
};

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
