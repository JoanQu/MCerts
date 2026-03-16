import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  BarChart3,
  Bookmark,
  Award,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/study', icon: BookOpen, label: 'Flashcards' },
  { to: '/quiz', icon: ClipboardList, label: 'Quiz' },
  { to: '/progress', icon: BarChart3, label: 'Progress' },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={`relative flex flex-col bg-navy-900 border-r border-navy-700 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      } min-h-screen`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-navy-700">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-azure-500 flex items-center justify-center">
          <Award size={18} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-white text-lg tracking-tight">MCerts</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive =
            to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group ${
                isActive
                  ? 'bg-azure-500/20 text-azure-400 border border-azure-500/30'
                  : 'text-slate-400 hover:bg-navy-700 hover:text-white'
              }`}
            >
              <Icon
                size={20}
                className={`flex-shrink-0 ${isActive ? 'text-azure-400' : 'text-slate-400 group-hover:text-white'}`}
              />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-20 w-6 h-6 bg-navy-700 border border-navy-600 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-navy-600 transition-all z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-4 border-t border-navy-700">
          <p className="text-xs text-slate-500">Azure Cert Study Tool</p>
          <p className="text-xs text-slate-600 mt-0.5">v1.0.0</p>
        </div>
      )}
    </aside>
  );
}
