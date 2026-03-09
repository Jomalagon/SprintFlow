import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, List, History, Zap } from 'lucide-react';

const navItems = [
  { to: '/board', icon: LayoutDashboard, label: 'Board' },
  { to: '/backlog', icon: List, label: 'Backlog' },
  { to: '/history', icon: History, label: 'Historial' }
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-56 bg-slate-800 border-r border-slate-700 flex flex-col flex-shrink-0">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-blue-400" />
          <span className="font-bold text-lg text-white">SprintFlow</span>
        </div>
        <p className="text-xs text-slate-400 mt-1">Gestión ágil de proyectos</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-500">SprintFlow v1.0</p>
      </div>
    </aside>
  );
};
