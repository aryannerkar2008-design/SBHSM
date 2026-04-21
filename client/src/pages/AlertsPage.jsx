import { useState, useEffect } from 'react';
import { Filter, Search, CheckCircle, AlertTriangle, AlertOctagon, Loader2, X, Bell, Shield, TrendingUp } from 'lucide-react';
import { alertService } from '../services/api';

const MOCK_ALERTS = [
  { _id: 'a1', bridgeId: { name: 'Brooklyn Bridge' }, severity: 'Critical', sensorType: 'stress',    message: 'Stress level exceeded safety margin — immediate inspection required.',  value: 92.4, status: 'active',   timestamp: Date.now() - 1000 * 60 * 5 },
  { _id: 'a2', bridgeId: { name: 'Brooklyn Bridge' }, severity: 'Warning',  sensorType: 'vibration', message: 'Elevated vibration detected on main pylon. Monitoring closely.',          value: 7.5,  status: 'active',   timestamp: Date.now() - 1000 * 60 * 12 },
  { _id: 'a3', bridgeId: { name: 'Brooklyn Bridge' }, severity: 'Warning',  sensorType: 'tilt',      message: 'Abnormal tilt angle beyond nominal operational threshold.',               value: 2.3,  status: 'active',   timestamp: Date.now() - 1000 * 60 * 20 },
  { _id: 'a4', bridgeId: { name: 'Golden Gate Bridge' }, severity: 'Warning', sensorType: 'temperature', message: 'High temperature observed — check thermal expansion joints.',         value: 72.1, status: 'resolved', timestamp: Date.now() - 1000 * 60 * 60 },
  { _id: 'a5', bridgeId: { name: 'Golden Gate Bridge' }, severity: 'Warning', sensorType: 'stress',  message: 'Stress approaching operational limits during peak traffic load.',          value: 81.0, status: 'resolved', timestamp: Date.now() - 1000 * 60 * 120 },
];

const FILTERS = ['All', 'Active', 'Resolved', 'Critical', 'Warning'];

export default function AlertsPage() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      try {
        let params = {};
        if (filter === 'Active' || filter === 'Resolved') params.status = filter.toLowerCase();
        else if (filter === 'Critical' || filter === 'Warning') params.severity = filter;

        const response = await alertService.getAll(params);
        setAlerts(response.data.length > 0 ? response.data : MOCK_ALERTS);
      } catch {
        setAlerts(MOCK_ALERTS);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, [filter]);

  const handleResolve = (id) => {
    setAlerts(prev => prev.map(a => a._id === id ? { ...a, status: 'resolved' } : a));
  };

  const filtered = alerts.filter(a => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.message?.toLowerCase().includes(q) ||
      a.sensorType?.toLowerCase().includes(q) ||
      (a.bridgeId?.name || '').toLowerCase().includes(q)
    );
  });

  const activeCount  = alerts.filter(a => a.status === 'active').length;
  const criticalCount = alerts.filter(a => a.severity === 'Critical').length;
  const resolvedCount = alerts.filter(a => a.status === 'resolved').length;

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert History</h1>
          <p className="text-slate-400 text-sm">Manage and resolve structural anomaly alerts.</p>
        </div>
        {activeCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl">
            <Bell size={14} className="text-red-400 animate-pulse" />
            <span className="text-red-400 text-sm font-bold">{activeCount} active alert{activeCount > 1 ? 's' : ''} requiring attention</span>
          </div>
        )}
      </div>

      {/* ── Stats Row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-saas-card border border-red-500/20 rounded-2xl p-4 text-center">
          <p className="text-3xl font-black text-red-400">{activeCount}</p>
          <p className="text-slate-500 text-xs uppercase tracking-wider mt-1 font-medium">Active</p>
        </div>
        <div className="bg-saas-card border border-amber-500/20 rounded-2xl p-4 text-center">
          <p className="text-3xl font-black text-amber-400">{criticalCount}</p>
          <p className="text-slate-500 text-xs uppercase tracking-wider mt-1 font-medium">Critical</p>
        </div>
        <div className="bg-saas-card border border-emerald-500/20 rounded-2xl p-4 text-center">
          <p className="text-3xl font-black text-emerald-400">{resolvedCount}</p>
          <p className="text-slate-500 text-xs uppercase tracking-wider mt-1 font-medium">Resolved</p>
        </div>
      </div>

      {/* ── Toolbar ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all border ${
                filter === f
                  ? 'bg-saas-primary/15 border-saas-primary/40 text-saas-primary'
                  : 'bg-saas-card border-saas-border text-slate-400 hover:text-white hover:border-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search alerts..."
            className="w-full bg-saas-card border border-saas-border rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-saas-primary transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Alert Cards Grid ───────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-saas-primary w-8 h-8" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
          <Shield size={40} className="opacity-30" />
          <p className="text-base font-medium">No alerts match your filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(alert => (
            <AlertCard key={alert._id} alert={alert} onResolve={handleResolve} />
          ))}
        </div>
      )}
    </div>
  );
}

function AlertCard({ alert, onResolve }) {
  const isCritical = alert.severity === 'Critical';
  const isActive   = alert.status === 'active';

  const config = isCritical
    ? { border: 'border-red-500/20',   bg: 'bg-red-500/5',   badge: 'bg-red-500/10 text-red-400 border-red-500/20',     icon: <AlertOctagon size={18} className="text-red-400 flex-shrink-0" />,   label: 'Critical' }
    : { border: 'border-amber-500/20', bg: 'bg-amber-500/5', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: <AlertTriangle size={18} className="text-amber-400 flex-shrink-0" />, label: 'Warning'  };

  const timeAgo = (ts) => {
    if (!ts) return 'unknown time';
    const timeValue = new Date(ts).getTime();
    if (isNaN(timeValue)) return 'unknown time';
    const mins = Math.floor((Date.now() - timeValue) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className={`bg-saas-card border ${config.border} rounded-2xl p-4 flex items-start gap-4 group hover:shadow-lg hover:shadow-black/10 transition-all`}>
      {/* Icon */}
      <div className={`p-2 rounded-xl ${config.bg} flex-shrink-0 mt-0.5`}>
        {config.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className={`px-2 py-0.5 text-[10px] font-bold border rounded-full ${config.badge}`}>{config.label}</span>
          <span className="px-2 py-0.5 text-[10px] font-bold border rounded-full bg-white/5 text-slate-400 border-white/10 uppercase">{alert.sensorType}</span>
          {isActive ? (
            <span className="px-2 py-0.5 text-[10px] font-bold border rounded-full bg-blue-500/10 text-blue-400 border-blue-500/20 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-blue-400 animate-pulse" /> Active
            </span>
          ) : (
            <span className="px-2 py-0.5 text-[10px] font-bold border rounded-full bg-white/5 text-slate-500 border-white/5">Resolved</span>
          )}
        </div>

        <p className="text-white text-sm font-medium leading-snug mb-2">{alert.message}</p>

        <div className="flex flex-wrap items-center gap-4 text-slate-500">
          {alert.bridgeId?.name && (
            <span className="text-xs flex items-center gap-1">
              🌉 {alert.bridgeId.name}
            </span>
          )}
          {alert.value !== undefined && (
            <span className="text-xs font-mono bg-white/5 px-2 py-0.5 rounded">
              Value: <strong className="text-slate-300">{alert.value}</strong>
            </span>
          )}
          <span className="text-xs">{timeAgo(alert.timestamp)}</span>
        </div>
      </div>

      {/* Action */}
      <div className="flex-shrink-0">
        {isActive ? (
          <button
            onClick={() => onResolve(alert._id)}
            className="px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-xl transition-all flex items-center gap-1.5"
          >
            <CheckCircle size={12} /> Resolve
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-slate-600 text-xs">
            <CheckCircle size={12} /> Done
          </div>
        )}
      </div>
    </div>
  );
}
