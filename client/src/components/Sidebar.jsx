import { NavLink } from 'react-router-dom';
import { Search, BarChart3, MessageCircle, Database, Activity } from 'lucide-react';

const navItems = [
  { to: '/', icon: Search, label: 'Search' },
  { to: '/statistics', icon: BarChart3, label: 'Statistics' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col z-40"
      style={{
        background: 'linear-gradient(180deg, rgba(15,23,42,0.98) 0%, rgba(30,41,59,0.95) 100%)',
        borderRight: '1px solid rgba(148,163,184,0.08)',
      }}
    >
      {/* Logo */}
      <div className="px-6 py-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
        >
          <Database size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">ClassicDB</h1>
          <p className="text-xs text-surface-400">Analytics Dashboard</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-surface-800" />

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-600/20 text-primary-400 shadow-lg shadow-primary-600/5'
                  : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/50'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Status indicator */}
      <div className="px-4 pb-6">
        <div className="glass-card px-4 py-3 flex items-center gap-2">
          <Activity size={14} className="text-success-500" />
          <span className="text-xs text-surface-400">Backend Connected</span>
        </div>
      </div>
    </aside>
  );
}
