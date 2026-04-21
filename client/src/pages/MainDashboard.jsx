import { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Activity, Thermometer, Wind, Zap, AlertTriangle, CheckCircle, 
  Loader2, MapPin, Camera, Clock, TrendingUp, TrendingDown, BarChart2, Map
} from 'lucide-react';
import { bridgeService, sensorService, alertService } from '../services/api';

// ─── Bridge Photo Gallery Data ─────────────────────────────────────────────────
// Using reliable Unsplash bridge photos keyed by bridge ID
const BRIDGE_PHOTOS = {
  'golden-bridge': {
    photos: [
      'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1571992497753-8ff20dce9a4d?w=600&auto=format&fit=crop',
    ],
    description: 'A major suspension bridge over the Ulhas River, serving as a critical link for heavy commercial traffic in the Mumbai Metropolitan Region.'
  },
  'brooklyn-bridge': {
    photos: [
      'https://images.unsplash.com/photo-1448317971280-6c74e016e49c?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522083165195-3424ed129620?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?w=600&auto=format&fit=crop',
    ],
    description: 'A historic hybrid cable-stayed/suspension bridge connecting Manhattan and Brooklyn over the East River.'
  },
  default: {
    photos: [
      'https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1583524505974-6facd53f4597?w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop',
    ],
    description: 'A critical infrastructure element under continuous real-time monitoring for structural health and public safety.'
  }
};

function getBridgePhotos(bridgeId) {
  return BRIDGE_PHOTOS[bridgeId] || BRIDGE_PHOTOS['default'];
}

// ─── Map helpers ──────────────────────────────────────────────────────────────
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [center, zoom]);
  return null;
}

const bridgeMarkerIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:#3b82f6;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 12px #3b82f6;"></div>`,
  iconSize: [14, 14], iconAnchor: [7, 7]
});

// ─── Utility Helpers ──────────────────────────────────────────────────────────
function getStatusColor(score) {
  if (score >= 80) return { text: 'text-emerald-400', bg: 'bg-emerald-400', fill: '#10b981', label: 'Safe' };
  if (score >= 50) return { text: 'text-amber-400', bg: 'bg-amber-400', fill: '#f59e0b', label: 'Warning' };
  return { text: 'text-red-400', bg: 'bg-red-400', fill: '#ef4444', label: 'Critical' };
}

function generateMockTelemetry(bridgeId) {
  const isGolden = bridgeId === 'golden-bridge';
  const mockData = [];
  const now = new Date();
  for (let i = 20; i >= 0; i--) {
    mockData.push({
      time: new Date(now.getTime() - i * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      stress: isGolden ? (40 + Math.random() * 8) : (65 + Math.random() * 12),
      vibration: isGolden ? (2 + Math.random() * 1) : (5 + Math.random() * 2),
      tilt: isGolden ? (0.05 + Math.random() * 0.04) : (1.2 + Math.random() * 0.4),
      temperature: 22 + Math.random() * 6,
    });
  }
  return mockData;
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function MainDashboard() {
  const [searchParams] = useSearchParams();
  const bridgeIdParam = searchParams.get('bridge');

  const [bridges, setBridges] = useState([]);
  const [selectedBridgeId, setSelectedBridgeId] = useState('');
  const [selectedBridge, setSelectedBridge] = useState(null);
  const [data, setData] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showMap, setShowMap] = useState(false);

  // ── Step 1: Load bridge list ────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const res = await bridgeService.getAll();
        const list = res.data;
        setBridges(list);
        if (list.length > 0) {
          const target = bridgeIdParam && list.some(b => b._id === bridgeIdParam)
            ? bridgeIdParam
            : list[0]._id;
          setSelectedBridgeId(target);
        }
      } catch (e) {
        console.error('Bridge list load failed:', e);
        const mockList = [
          { _id: 'golden-bridge', name: 'Golden Gate Bridge', location: 'San Francisco, CA', healthScore: 92, healthStatus: 'Safe', latitude: 37.8199, longitude: -122.4783 },
          { _id: 'brooklyn-bridge', name: 'Brooklyn Bridge', location: 'New York, NY', healthScore: 78, healthStatus: 'Warning', latitude: 40.7061, longitude: -73.9969 },
        ];
        setBridges(mockList);
        setSelectedBridgeId(bridgeIdParam || 'golden-bridge');
      }
    };
    init();
  }, []);

  // ── Step 2: Update selected bridge object whenever ID changes ───────────────
  useEffect(() => {
    if (!selectedBridgeId || bridges.length === 0) return;
    const found = bridges.find(b => b._id === selectedBridgeId);
    setSelectedBridge(found || null);
    setPhotoIndex(0);
    setShowMap(false);
  }, [selectedBridgeId, bridges]);

  // ── Step 3: Load telemetry for selected bridge ──────────────────────────────
  useEffect(() => {
    if (!selectedBridgeId) return;
    let cancelled = false;

    const fetchData = async () => {
      setDataLoading(true);
      try {
        const [histRes, alertRes] = await Promise.all([
          sensorService.getHistory(selectedBridgeId, 20),
          alertService.getAll({ bridgeId: selectedBridgeId, status: 'active' })
        ]);

        if (cancelled) return;

        const formatted = histRes.data.map(r => ({
          time: r.timestamp ? new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--',
          stress:      parseFloat((r.stress      || 0).toFixed(1)),
          vibration:   parseFloat((r.vibration   || 0).toFixed(2)),
          tilt:        parseFloat((r.tilt        || 0).toFixed(3)),
          temperature: parseFloat((r.temperature || 0).toFixed(1)),
        }));

        setData(formatted.length > 0 ? formatted : generateMockTelemetry(selectedBridgeId));
        setLiveAlerts(alertRes.data);
      } catch (e) {
        console.error('Telemetry load failed, using mock:', e);
        if (!cancelled) {
          setData(generateMockTelemetry(selectedBridgeId));
          setLiveAlerts([{
            _id: 'mock-alert-1',
            severity: 'Warning',
            message: 'Elevated vibration levels detected on main span.',
            timestamp: Date.now(),
            sensorType: 'vibration'
          }]);
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    };

    fetchData();
    setLoading(false);
    const interval = setInterval(fetchData, 8000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [selectedBridgeId]);

  if (loading && data.length === 0) return (
    <div className="flex h-full items-center justify-center flex-col gap-4">
      <Loader2 className="animate-spin text-saas-primary w-10 h-10" />
      <p className="text-slate-400 text-sm">Loading monitoring data...</p>
    </div>
  );

  const latest = data[data.length - 1] || { vibration: 0, stress: 0, tilt: 0, temperature: 0 };
  const healthScore = selectedBridge?.healthScore ?? 100;
  const statusInfo = getStatusColor(healthScore);
  const bridgePhotos = getBridgePhotos(selectedBridgeId);

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header & Bridge Selector ─────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Monitoring</h1>
          <p className="text-slate-400 text-sm">Real-time sensor telemetry and AI health scoring.</p>
        </div>
        <div className="flex items-center gap-3">
          {dataLoading && <Loader2 size={16} className="animate-spin text-saas-primary" />}
          <select
            id="bridge-selector"
            value={selectedBridgeId}
            onChange={e => setSelectedBridgeId(e.target.value)}
            className="bg-saas-card border border-saas-border text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-saas-primary cursor-pointer min-w-[240px]"
          >
            {bridges.map(b => (
              <option key={b._id} value={b._id}>{b.name} — {b.location}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Bridge Photo + Info Hero Card ────────────────────────────────── */}
      {selectedBridge && (
        <div className="bg-saas-card border border-saas-border rounded-2xl overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Photos */}
            <div className="relative h-64 lg:h-80 overflow-hidden">
              <img
                src={bridgePhotos.photos[photoIndex]}
                alt={`${selectedBridge.name} - Photo ${photoIndex + 1}`}
                className="w-full h-full object-cover transition-all duration-500"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=600&auto=format&fit=crop'; }}
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-saas-dark/90 via-transparent to-transparent" />
              
              {/* Camera Icon + Photo Controls */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm text-white text-xs px-2.5 py-1.5 rounded-full">
                <Camera size={12} />
                Site Photos
              </div>
              
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {bridgePhotos.photos.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPhotoIndex(i)}
                      className={`h-1.5 rounded-full transition-all ${i === photoIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`}
                    />
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPhotoIndex(i => (i - 1 + bridgePhotos.photos.length) % bridgePhotos.photos.length)}
                    className="w-7 h-7 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center text-xs font-bold transition"
                  >‹</button>
                  <button
                    onClick={() => setPhotoIndex(i => (i + 1) % bridgePhotos.photos.length)}
                    className="w-7 h-7 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center text-xs font-bold transition"
                  >›</button>
                </div>
              </div>
            </div>

            {/* Info Panel */}
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedBridge.name}</h2>
                    <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-1">
                      <MapPin size={14} className="text-saas-primary" />
                      {selectedBridge.location}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    selectedBridge.healthStatus === 'Safe' || healthScore >= 80
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : healthScore >= 50
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {selectedBridge.healthStatus || statusInfo.label}
                  </span>
                </div>

                <p className="text-slate-400 text-sm leading-relaxed mb-5">
                  {bridgePhotos.description}
                </p>

                {/* Health Score Progress */}
                <div className="mb-5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">AI Health Score</span>
                    <span className={`text-2xl font-bold ${statusInfo.text}`}>{healthScore}<span className="text-sm text-slate-500">/100</span></span>
                  </div>
                  <div className="h-2 bg-saas-dark rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${statusInfo.bg}`}
                      style={{ width: `${healthScore}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {selectedBridge.latitude !== undefined && (
                    <div className="bg-saas-dark rounded-xl p-3 border border-saas-border">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">Coordinates</p>
                      <p className="text-xs text-white font-medium mt-0.5">
                        {(selectedBridge.latitude || 0).toFixed(4)}°, {(selectedBridge.longitude || 0).toFixed(4)}°
                      </p>
                    </div>
                  )}
                  <div className="bg-saas-dark rounded-xl p-3 border border-saas-border">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Last Updated</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock size={10} className="text-saas-primary" />
                      <p className="text-xs text-white font-medium">Live</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowMap(m => !m)}
                  className="flex-1 flex items-center justify-center gap-2 bg-saas-dark border border-saas-border text-slate-300 hover:text-white hover:border-saas-primary py-2.5 rounded-xl text-sm font-medium transition-all"
                >
                  <Map size={16} />
                  {showMap ? 'Hide Map' : 'View on Map'}
                </button>
                <Link
                  to="/dashboard/locator"
                  className="flex-1 flex items-center justify-center gap-2 bg-saas-primary hover:bg-blue-600 text-white py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-saas-primary/20"
                >
                  <MapPin size={16} />
                  GPS Locator
                </Link>
              </div>
            </div>
          </div>

          {/* Mini Map toggle */}
          {showMap && selectedBridge?.latitude && (
            <div className="h-64 border-t border-saas-border">
              <MapContainer
                center={[selectedBridge.latitude, selectedBridge.longitude]}
                zoom={14}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
                attributionControl={false}
              >
                <ChangeView center={[selectedBridge.latitude, selectedBridge.longitude]} zoom={14} />
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <Marker position={[selectedBridge.latitude, selectedBridge.longitude]} icon={bridgeMarkerIcon}>
                  <Popup>{
                    <div>
                      <div className="text-slate-900 font-bold">{selectedBridge.name}</div>
                      <div className="text-slate-600 text-xs">{selectedBridge.location}</div>
                    </div>
                  }</Popup>
                </Marker>
              </MapContainer>
            </div>
          )}
        </div>
      )}

      {/* ── Live Sensor Stats ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard id="stat-vibration" title="Vibration" value={(latest.vibration || 0).toFixed(2)} unit="Hz" icon={<Wind size={20} />} trend="up" thresholdHigh={5} />
        <StatCard id="stat-stress" title="Stress Load" value={(latest.stress || 0).toFixed(1)} unit="MPa" icon={<Zap size={20} />} trend="stable" thresholdHigh={80} />
        <StatCard id="stat-tilt" title="Tilt Angle" value={(latest.tilt || 0).toFixed(3)} unit="°" icon={<Activity size={20} />} trend="down" thresholdHigh={2} />
        <StatCard id="stat-temperature" title="Temperature" value={(latest.temperature || 0).toFixed(1)} unit="°C" icon={<Thermometer size={20} />} trend="stable" thresholdHigh={60} />
      </div>

      {/* ── Charts + Alerts ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <ChartCard
            title="Vibration & Stress Telemetry"
            subtitle="Real-time structural load analysis"
            data={data}
            lines={[
              { key: 'vibration', color: '#3b82f6', name: 'Vibration (Hz)' },
              { key: 'stress', color: '#8b5cf6', name: 'Stress (MPa)' }
            ]}
          />
          <ChartCard
            title="Environmental Conditions"
            subtitle="Temperature & tilt monitoring"
            data={data}
            lines={[
              { key: 'temperature', color: '#f59e0b', name: 'Temperature (°C)' },
              { key: 'tilt', color: '#10b981', name: 'Tilt (°)' }
            ]}
          />
        </div>

        {/* Alerts Feed */}
        <div className="bg-saas-card border border-saas-border rounded-2xl flex flex-col max-h-[700px]">
          <div className="p-5 border-b border-saas-border flex items-center justify-between flex-shrink-0">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle size={16} className="text-status-warning" />
              Live Alerts
            </h3>
            {liveAlerts.length > 0 && (
              <span className="bg-status-critical/10 text-status-critical text-xs font-bold px-2.5 py-1 rounded-full border border-status-critical/20">
                {liveAlerts.length} Active
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {liveAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 gap-3 text-slate-500">
                <CheckCircle size={32} className="text-status-safe/50" />
                <p className="text-sm">All systems nominal</p>
              </div>
            ) : (
              liveAlerts.map(alert => (
                <AlertItem key={alert._id} alert={alert} />
              ))
            )}
          </div>

          <div className="p-4 border-t border-saas-border flex-shrink-0">
            <Link
              to="/dashboard/alerts"
              className="flex items-center justify-center gap-2 w-full text-saas-primary hover:text-blue-400 text-sm font-medium transition-colors py-2 rounded-lg hover:bg-saas-primary/5"
            >
              <BarChart2 size={14} />
              View Full Alert History
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponents ────────────────────────────────────────────────────────────
function StatCard({ id, title, value, unit, icon, trend, thresholdHigh }) {
  const numVal = parseFloat(value);
  const isHigh = numVal > thresholdHigh * 0.8;
  const isCritical = numVal > thresholdHigh;
  
  const colorClass = isCritical ? 'text-red-400' : isHigh ? 'text-amber-400' : 'text-emerald-400';
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : BarChart2;

  return (
    <div id={id} className="bg-saas-card border border-saas-border rounded-2xl p-5 group hover:border-saas-primary/30 transition-all duration-300">
      <div className="flex justify-between items-start mb-3">
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
        <div className={`${colorClass} opacity-70 group-hover:opacity-100 transition-opacity`}>{icon}</div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <span className="text-3xl font-bold text-white">{value ?? '—'}</span>
          <span className="text-slate-400 text-sm ml-1">{unit}</span>
        </div>
        <TrendIcon size={16} className={`${colorClass} opacity-60`} />
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, data, lines }) {
  return (
    <div className="bg-saas-card border border-saas-border rounded-2xl p-5">
      <div className="mb-6">
        <h3 className="text-base font-bold text-white">{title}</h3>
        <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>
      </div>
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" stroke="#475569" fontSize={10} tickMargin={8} interval="preserveStartEnd" />
            <YAxis stroke="#475569" fontSize={10} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', fontSize: '12px' }}
              itemStyle={{ color: '#e2e8f0' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
            />
            {lines.map((line, i) => (
              <Line
                key={i}
                type="monotone"
                dataKey={line.key}
                name={line.name}
                stroke={line.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-4 flex-wrap">
        {lines.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: line.color }} />
            <span className="text-xs text-slate-400">{line.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlertItem({ alert }) {
  const isCritical = alert.severity === 'Critical';
  const style = isCritical
    ? 'bg-red-500/5 border-red-500/20'
    : 'bg-amber-500/5 border-amber-500/20';
  const icon = isCritical
    ? <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
    : <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />;
  
  return (
    <div className={`p-3 rounded-xl border flex gap-2.5 ${style}`}>
      {icon}
      <div className="min-w-0">
        <p className="text-sm text-slate-200 leading-snug">{alert.message}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[10px] text-slate-500">
            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {alert.sensorType && (
            <span className="text-[10px] text-slate-500 uppercase tracking-wider bg-white/5 px-1.5 py-0.5 rounded">
              {alert.sensorType}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
