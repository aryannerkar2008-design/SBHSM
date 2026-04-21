import { Bell, Search, User, LogOut, MapPin, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

const PAGE_NAMES = {
  '/dashboard': 'Live Monitoring',
  '/dashboard/locator': 'GPS Bridge Locator',
  '/dashboard/alerts': 'Alert History',
  '/dashboard/bridges': 'Bridge Management',
  '/dashboard/reports': 'Reports',
  '/dashboard/settings': 'Settings',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const pageName = PAGE_NAMES[location.pathname] || 'Dashboard';

  return (
    <header
      className="h-16 flex items-center justify-between px-6 z-10 flex-shrink-0 relative"
      style={{ background: 'rgba(15,23,42,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)' }}
    >
      {/* Left: Page Breadcrumb */}
      <div className="flex items-center gap-3">
        <div>
          <h2 className="text-white font-semibold text-sm">{pageName}</h2>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">System Online</span>
          </div>
        </div>
      </div>

      {/* Center: Search */}
      <div className="flex-1 max-w-xs mx-8 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
          <input
            type="text"
            placeholder="Search bridges, alerts..."
            className="w-full text-sm text-white rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-saas-primary transition-colors"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* GPS Quick Link */}
        <Link
          to="/dashboard/locator"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-saas-primary hover:bg-saas-primary/5 transition-all text-xs font-medium border border-transparent hover:border-saas-primary/20"
        >
          <MapPin size={14} />
          GPS Locator
        </Link>

        {/* Notification bell */}
        <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-white/5" />

        {/* User Info */}
        <div className="flex items-center gap-2.5">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-white leading-tight">{user?.name || 'Demo Admin'}</p>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              <Shield size={9} className="text-saas-primary" />
              <p className="text-[10px] text-slate-400">{user?.role || 'Admin'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-8 h-8 rounded-full bg-saas-primary/20 border border-saas-primary/30 flex items-center justify-center text-saas-primary font-bold text-sm hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400 transition-all group"
            title="Logout"
          >
            <span className="group-hover:hidden">{user?.name?.[0]?.toUpperCase() || 'A'}</span>
            <LogOut size={13} className="hidden group-hover:block" />
          </button>
        </div>
      </div>
    </header>
  );
}
