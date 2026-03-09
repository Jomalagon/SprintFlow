import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Common/Sidebar';
import { SprintBoard } from './pages/SprintBoard';
import { Backlog } from './pages/Backlog';
import { History } from './pages/History';

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-900">
      <Sidebar />
      <main className="flex-1 overflow-hidden flex flex-col">
        <Routes>
          <Route path="/" element={<Navigate to="/board" replace />} />
          <Route path="/board" element={<SprintBoard />} />
          <Route path="/backlog" element={<Backlog />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  );
}
