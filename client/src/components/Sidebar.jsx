import { Link, useLocation } from 'react-router-dom';
import { Activity, AlertTriangle, Database, FileText, Settings, LogOut, MapPin, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={19} /> },
    { name: 'GPS Locator', path: '/dashboard/locator', icon: <MapPin size={19} /> },
    { name: 'Alerts', path: '/dashboard/alerts', icon: <AlertTriangle size={19} /> },
    { name: 'Bridges', path: '/dashboard/bridges', icon: <Database size={19} /> },
    { name: 'Reports', path: '/dashboard/reports', icon: <FileText size={19} /> },
  ];

  return (
    <div
      className="w-64 flex flex-col transition-all duration-300 relative overflow-hidden"
      style={{ background: 'rgba(15,23,42,0.95)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* Bridge silhouette background in sidebar */}
      <div
        className="absolute inset-0 bg-cover bg-bottom opacity-5 pointer-events-none"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1583524505974-6facd53f4597?w=400&auto=format&fit=crop&q=40')` }}
      />

      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-white/5 relative z-10 flex-shrink-0">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-saas-primary flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(59,130,246,0.4)]">
            <Activity className="text-white" size={17} />
          </div>
          <div>
            <span className="text-white font-bold text-base tracking-wide">SBHMS</span>
            <div className="flex items-center gap-1 -mt-0.5">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[9px] text-emerald-400 font-medium tracking-widest uppercase">Live</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6 px-3 relative z-10">
        <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold px-3 mb-3">Navigation</p>
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-saas-primary/15 text-saas-primary border border-saas-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className={isActive ? 'text-saas-primary' : ''}>{item.icon}</span>
                <span className="font-medium text-sm">{item.name}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-saas-primary" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User + Actions */}
      <div className="p-4 border-t border-white/5 space-y-1 relative z-10 flex-shrink-0">
        {user && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-saas-primary/20 flex items-center justify-center text-saas-primary font-bold text-sm flex-shrink-0">
              {user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user.name || 'Engineer'}</p>
              <p className="text-slate-500 text-xs truncate">{user.role || 'User'}</p>
            </div>
          </div>
        )}
        <Link to="/dashboard/settings" className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-white transition-colors w-full rounded-xl hover:bg-white/5 text-sm">
          <Settings size={18} />
          <span className="font-medium">Settings</span>
        </Link>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 text-red-400 hover:bg-red-500/10 transition-colors w-full rounded-xl text-sm"
        >
          <LogOut size={18} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
