import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  MessageSquare,
  Clock,
  ClipboardList,
  LogOut,
  Scale,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const NAV_ITEMS = [
  { to: '/portal/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/portal/documents', icon: FileText, label: 'Documents' },
  { to: '/portal/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/portal/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/portal/timeline', icon: Clock, label: 'Timeline' },
  { to: '/portal/intake', icon: ClipboardList, label: 'Intake Form' },
];

export function PortalLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar */}
      <aside className="w-64 bg-navy-700 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-navy-600">
          <div className="flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-teal-400" />
            <div>
              <h1 className="font-serif text-lg leading-tight">EMAN</h1>
              <p className="text-[10px] text-navy-300 tracking-wider uppercase">& Associates P.C.</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-navy-600 text-white'
                    : 'text-navy-200 hover:bg-navy-600/50 hover:text-white'
                }`
              }
            >
              <Icon className="w-4.5 h-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-navy-600">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-sm font-medium">
              {user?.fullName?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-[11px] text-navy-300 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-navy-300 hover:text-white transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
