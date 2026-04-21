import { useState, useEffect } from 'react';
import { FileText, Download, Loader2, TrendingUp, Activity, Shield, Calendar, BarChart2, ChevronRight } from 'lucide-react';
import { bridgeService } from '../services/api';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const MONTHLY_DATA = [
  { month: 'Nov', safe: 28, warning: 3, critical: 1 },
  { month: 'Dec', safe: 27, warning: 4, critical: 1 },
  { month: 'Jan', safe: 26, warning: 5, critical: 2 },
  { month: 'Feb', safe: 29, warning: 2, critical: 0 },
  { month: 'Mar', safe: 25, warning: 6, critical: 1 },
  { month: 'Apr', safe: 24, warning: 5, critical: 2 },
];

const HEALTH_TREND = [
  { week: 'W1', score: 88 }, { week: 'W2', score: 85 }, { week: 'W3', score: 82 },
  { week: 'W4', score: 84 }, { week: 'W5', score: 79 }, { week: 'W6', score: 83 },
];

const PIE_DATA = [
  { name: 'Safe', value: 24, color: '#10b981' },
  { name: 'Warning', value: 5, color: '#f59e0b' },
  { name: 'Critical', value: 2, color: '#ef4444' },
];

export default function ReportsPage() {
  const [bridges, setBridges] = useState([]);
  const [selectedBridge, setSelectedBridge] = useState('');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchBridges = async () => {
      try {
        const response = await bridgeService.getAll();
        setBridges(response.data);
        if (response.data.length > 0) setSelectedBridge(response.data[0]._id);
      } catch {
        const mock = [
          { _id: 'golden-bridge',   name: 'Golden Gate Bridge',  location: 'San Francisco, CA' },
          { _id: 'brooklyn-bridge', name: 'Brooklyn Bridge',      location: 'New York, NY'      },
        ];
        setBridges(mock);
        setSelectedBridge('golden-bridge');
      } finally {
        setLoading(false);
      }
    };
    fetchBridges();
  }, []);

  const handleDownload = async () => {
    if (!selectedBridge) return;
    setDownloading(true);
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    window.open(`${API_URL}/reports/${selectedBridge}/export`, '_blank');
    await new Promise(r => setTimeout(r, 1000));
    setDownloading(false);
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center flex-col gap-4">
      <Loader2 className="animate-spin text-saas-primary w-10 h-10" />
      <p className="text-slate-400 text-sm">Loading report data...</p>
    </div>
  );

  const selectedBridgeName = bridges.find(b => b._id === selectedBridge)?.name || 'Bridge';

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-slate-400 text-sm">Health trends, export tools, and infrastructure intelligence.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedBridge}
            onChange={e => setSelectedBridge(e.target.value)}
            className="bg-saas-card border border-saas-border text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-saas-primary cursor-pointer"
          >
            {bridges.map(b => (
              <option key={b._id} value={b._id}>{b.name} — {b.location}</option>
            ))}
          </select>
          <button
            onClick={handleDownload}
            disabled={!selectedBridge || downloading}
            className="bg-saas-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold text-sm transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] disabled:opacity-50"
          >
            {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            Export CSV
          </button>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Health Score', value: '83.4', unit: '/100', icon: <Shield size={18} />, color: 'text-emerald-400', border: 'border-emerald-500/20' },
          { label: 'Total Alerts (30d)', value: '27',  unit: '',     icon: <Activity size={18} />, color: 'text-amber-400', border: 'border-amber-500/20' },
          { label: 'Inspections Due',   value: '3',   unit: '',     icon: <Calendar size={18} />, color: 'text-blue-400',   border: 'border-blue-500/20'   },
          { label: 'Uptime',            value: '99.7', unit: '%',   icon: <TrendingUp size={18} />, color: 'text-saas-primary', border: 'border-saas-primary/20' },
        ].map(k => (
          <div key={k.label} className={`bg-saas-card border ${k.border} rounded-2xl p-4`}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-500 text-xs uppercase tracking-wider font-medium">{k.label}</p>
              <div className={`${k.color} opacity-70`}>{k.icon}</div>
            </div>
            <p className={`text-2xl font-black ${k.color}`}>{k.value}<span className="text-sm text-slate-500 ml-0.5">{k.unit}</span></p>
          </div>
        ))}
      </div>

      {/* ── Charts Row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Alert Breakdown */}
        <div className="lg:col-span-2 bg-saas-card border border-saas-border rounded-2xl p-5">
          <div className="mb-5">
            <h3 className="text-base font-bold text-white">Monthly Status Breakdown</h3>
            <p className="text-slate-500 text-xs mt-0.5">Alert distribution across all registered bridges</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_DATA} margin={{ top: 5, right: 5, bottom: 5, left: -15 }} barSize={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="safe"     name="Safe"     fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="warning"  name="Warning"  fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="critical" name="Critical" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-5 mt-3">
            {[{ color: 'bg-emerald-400', label: 'Safe' }, { color: 'bg-amber-400', label: 'Warning' }, { color: 'bg-red-400', label: 'Critical' }].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-sm ${l.color}`} />
                <span className="text-xs text-slate-400">{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Pie */}
        <div className="bg-saas-card border border-saas-border rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white">Current Status</h3>
            <p className="text-slate-500 text-xs mt-0.5">Fleet-wide health overview</p>
          </div>
          <div className="h-40 mb-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={42} outerRadius={68} dataKey="value" paddingAngle={3}>
                  {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {PIE_DATA.map(d => (
              <div key={d.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-slate-400">{d.name}</span>
                </div>
                <span className="text-xs font-bold text-white">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Health Trend Chart ─────────────────────────────────────────────── */}
      <div className="bg-saas-card border border-saas-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-white">Average Health Score Trend</h3>
            <p className="text-slate-500 text-xs mt-0.5">6-week rolling average across all monitored bridges</p>
          </div>
          <span className="text-2xl font-black text-saas-primary">83.4 <span className="text-sm text-slate-500">avg</span></span>
        </div>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={HEALTH_TREND} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="week" stroke="#475569" fontSize={11} />
              <YAxis stroke="#475569" fontSize={11} domain={[70, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#e2e8f0' }}
              />
              <Line type="monotone" dataKey="score" name="Health Score" stroke="#3b82f6" strokeWidth={2.5} dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Export Panel ───────────────────────────────────────────────────── */}
      <div className="bg-saas-card border border-saas-border rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-14 h-14 bg-saas-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <FileText className="text-saas-primary" size={28} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1">Export Sensor Telemetry</h3>
            <p className="text-slate-400 text-sm">Download historical sensor data for <strong className="text-white">{selectedBridgeName}</strong> as a CSV file for offline analysis and engineering reports.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
            <button
              onClick={handleDownload}
              disabled={!selectedBridge || downloading}
              className="bg-saas-primary hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
            >
              {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              Download CSV
            </button>
            <Link
              to="/dashboard"
              className="px-6 py-3 rounded-xl font-semibold text-sm bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <BarChart2 size={16} />
              View Live Data
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
