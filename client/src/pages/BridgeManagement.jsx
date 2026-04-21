import { useState, useEffect } from 'react';
import { Plus, MapPin, Calendar, Activity, Loader2, X, TrendingUp, TrendingDown, AlertTriangle, Camera, Navigation } from 'lucide-react';
import { bridgeService } from '../services/api';
import { Link } from 'react-router-dom';

// Bridge photos matching mock bridge IDs
const BRIDGE_PHOTOS = {
  'golden-bridge':     'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&auto=format&fit=crop&q=80',
  'brooklyn-bridge':   'https://images.unsplash.com/photo-1448317971280-6c74e016e49c?w=600&auto=format&fit=crop&q=80',
  'river-cross':       'https://images.unsplash.com/photo-1583524505974-6facd53f4597?w=600&auto=format&fit=crop&q=80',
  'highway-overpass':  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=80',
  default:             'https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=600&auto=format&fit=crop&q=80',
};

function getBridgePhoto(id) {
  return BRIDGE_PHOTOS[id] || BRIDGE_PHOTOS.default;
}

export default function BridgeManagement() {
  const [bridges, setBridges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBridge, setNewBridge] = useState({ name: '', location: '', latitude: '', longitude: '', installDate: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchBridges = async () => {
      try {
        const response = await bridgeService.getAll();
        setBridges(response.data);
      } catch (err) {
        console.error(err);
        setError('Loaded from mock data — DB offline.');
        setBridges([
          { _id: 'golden-bridge',   name: 'Golden Gate Bridge',  location: 'San Francisco, CA', installDate: '2020-01-15', healthScore: 92, healthStatus: 'Safe',     sensors: 24, latitude: 37.8199,  longitude: -122.4783 },
          { _id: 'brooklyn-bridge', name: 'Brooklyn Bridge',      location: 'New York, NY',      installDate: '2018-05-22', healthScore: 78, healthStatus: 'Warning',  sensors: 18, latitude: 40.7061,  longitude: -73.9969  },
          { _id: 'highway-overpass',name: 'Highway Overpass',     location: 'Delhi',             installDate: '2015-11-08', healthScore: 45, healthStatus: 'Critical', sensors: 32, latitude: 28.6139,  longitude: 77.2090   },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchBridges();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 500)); // simulate save
    const bridgeToAdd = {
      _id: `bridge-${Date.now()}`,
      name: newBridge.name,
      location: newBridge.location,
      latitude: parseFloat(newBridge.latitude) || 0,
      longitude: parseFloat(newBridge.longitude) || 0,
      installDate: newBridge.installDate || new Date().toISOString().split('T')[0],
      healthScore: 100,
      healthStatus: 'Safe',
      sensors: 0,
    };
    setBridges(prev => [bridgeToAdd, ...prev]);
    setIsModalOpen(false);
    setNewBridge({ name: '', location: '', latitude: '', longitude: '', installDate: '' });
    setSubmitting(false);
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center flex-col gap-4">
      <Loader2 className="animate-spin text-saas-primary w-10 h-10" />
      <p className="text-slate-400 text-sm">Loading infrastructure data...</p>
    </div>
  );

  const stats = {
    total: bridges.length,
    safe: bridges.filter(b => (b.healthStatus || b.status) === 'Safe').length,
    warning: bridges.filter(b => (b.healthStatus || b.status) === 'Warning').length,
    critical: bridges.filter(b => (b.healthStatus || b.status) === 'Critical').length,
  };

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Bridge Management</h1>
          <p className="text-slate-400 text-sm">Registered infrastructure with GPS tracking and health scoring.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-saas-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.4)] text-sm"
        >
          <Plus size={17} />
          Register Bridge
        </button>
      </div>

      {/* ── Summary Stats ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bridges', value: stats.total, color: 'text-white', bg: 'border-white/10' },
          { label: 'Safe',     value: stats.safe,     color: 'text-emerald-400', bg: 'border-emerald-500/20' },
          { label: 'Warning',  value: stats.warning,  color: 'text-amber-400',   bg: 'border-amber-500/20'   },
          { label: 'Critical', value: stats.critical, color: 'text-red-400',     bg: 'border-red-500/20'     },
        ].map(s => (
          <div key={s.label} className={`bg-saas-card border ${s.bg} rounded-2xl p-4 text-center`}>
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Error Banner ───────────────────────────────────────────────────── */}
      {error && (
        <div className="text-amber-400 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle size={14} /> {error}
        </div>
      )}

      {/* ── Bridge Cards Grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {bridges.map(bridge => (
          <BridgeCard key={bridge._id} bridge={bridge} />
        ))}
      </div>

      {/* ── Register Modal ─────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div
            className="w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative"
            style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            {/* Modal Bridge Image Header */}
            <div className="relative h-36 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=800&auto=format&fit=crop&q=70"
                alt="Bridge"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-saas-dark/90" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
                <div>
                  <h2 className="text-white font-bold text-lg">Register New Bridge</h2>
                  <p className="text-slate-400 text-xs">Add infrastructure to GPS monitoring network</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-white bg-black/40 rounded-full p-1.5 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleRegister} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Bridge Name</label>
                  <input
                    required type="text" value={newBridge.name}
                    onChange={e => setNewBridge({ ...newBridge, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-saas-primary text-sm transition-colors"
                    placeholder="e.g. Golden Gate Overpass"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Location</label>
                  <input
                    required type="text" value={newBridge.location}
                    onChange={e => setNewBridge({ ...newBridge, location: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-saas-primary text-sm transition-colors"
                    placeholder="e.g. Mumbai, Maharashtra"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Latitude</label>
                  <input
                    required type="number" step="any" value={newBridge.latitude}
                    onChange={e => setNewBridge({ ...newBridge, latitude: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-saas-primary text-sm"
                    placeholder="e.g. 19.0760"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Longitude</label>
                  <input
                    required type="number" step="any" value={newBridge.longitude}
                    onChange={e => setNewBridge({ ...newBridge, longitude: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-saas-primary text-sm"
                    placeholder="e.g. 72.8777"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Installation Date</label>
                  <input
                    required type="date" value={newBridge.installDate}
                    onChange={e => setNewBridge({ ...newBridge, installDate: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-saas-primary text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-medium text-slate-400 hover:text-white bg-white/5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-saas-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  {submitting ? 'Registering...' : 'Register Bridge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BridgeCard({ bridge }) {
  const status = bridge.healthStatus || bridge.status || 'Safe';
  const score = bridge.healthScore ?? 100;

  const statusConfig = {
    Safe:     { text: 'text-emerald-400', border: 'border-emerald-500/20', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
    Warning:  { text: 'text-amber-400',   border: 'border-amber-500/20',   badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',     bar: 'bg-amber-400',   dot: 'bg-amber-400'   },
    Critical: { text: 'text-red-400',     border: 'border-red-500/20',     badge: 'bg-red-500/10 text-red-400 border-red-500/20',           bar: 'bg-red-400',     dot: 'bg-red-400'     },
  };

  const cfg = statusConfig[status] || statusConfig.Safe;

  return (
    <div className={`bg-saas-card border ${cfg.border} rounded-2xl overflow-hidden group hover:shadow-xl hover:shadow-black/20 transition-all duration-300 flex flex-col`}>
      {/* Bridge Photo */}
      <div className="relative h-44 overflow-hidden flex-shrink-0">
        <img
          src={getBridgePhoto(bridge._id)}
          alt={bridge.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          onError={e => { e.target.src = BRIDGE_PHOTOS.default; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-saas-card via-saas-card/20 to-transparent" />

        {/* Live Status Dot */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/10">
          <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${cfg.dot}`} />
          <span className="text-[10px] text-white font-semibold">{status}</span>
        </div>

        {/* GPS coordinates badge */}
        {bridge.latitude && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
            <Navigation size={10} className="text-saas-primary" />
            <span className="text-[9px] text-slate-300">{bridge.latitude?.toFixed(3)}°, {bridge.longitude?.toFixed(3)}°</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">{bridge.name}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin size={12} className="text-slate-500" />
              <span className="text-xs text-slate-400">{bridge.location}</span>
            </div>
          </div>
          <span className={`px-2 py-0.5 text-[10px] font-bold border rounded-full flex-shrink-0 ${cfg.badge}`}>{status}</span>
        </div>

        {/* Health Score */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">AI Health Score</span>
            <span className={`text-base font-black ${cfg.text}`}>{score}<span className="text-xs text-slate-600">/100</span></span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`} style={{ width: `${score}%` }} />
          </div>
        </div>

        {/* Meta Info */}
        <div className="space-y-2 mb-5 flex-1">
          {bridge.installDate && (
            <div className="flex items-center gap-2 text-slate-400">
              <Calendar size={13} className="text-slate-600" />
              <span className="text-xs">Installed: {typeof bridge.installDate === 'string' ? bridge.installDate.split('T')[0] : bridge.installDate}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-slate-400">
            <Activity size={13} className="text-slate-600" />
            <span className="text-xs">{bridge.sensors ?? 0} Active Sensors</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-white/5">
          <Link
            to={`/dashboard?bridge=${bridge._id}`}
            className="flex-1 text-center text-xs font-bold text-saas-primary hover:text-white hover:bg-saas-primary py-2 rounded-xl border border-saas-primary/30 hover:border-saas-primary transition-all"
          >
            Live Data
          </Link>
          <Link
            to="/dashboard/locator"
            className="flex-1 text-center text-xs font-bold text-slate-400 hover:text-white hover:bg-white/10 py-2 rounded-xl border border-white/5 hover:border-white/10 transition-all flex items-center justify-center gap-1"
          >
            <Navigation size={11} />
            Locate
          </Link>
        </div>
      </div>
    </div>
  );
}
