import React, { useState, useEffect, Component } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Info, AlertTriangle, AlertOctagon, Loader2, Shield, Wifi, Activity, Clock } from 'lucide-react';
import { bridgeService } from '../services/api';
import { Link } from 'react-router-dom';

// ─── Bridge Photo Data ─────────────────────────────────────────────────────────
const BRIDGE_PHOTOS = {
  'golden-bridge':     'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=400&auto=format&fit=crop&q=70',
  'brooklyn-bridge':   'https://images.unsplash.com/photo-1448317971280-6c74e016e49c?w=400&auto=format&fit=crop&q=70',
  'river-cross':       'https://images.unsplash.com/photo-1583524505974-6facd53f4597?w=400&auto=format&fit=crop&q=70',
  'highway-overpass':  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&auto=format&fit=crop&q=70',
  default:             'https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=400&auto=format&fit=crop&q=70',
};

function getBridgePhoto(id) {
  return BRIDGE_PHOTOS[id] || BRIDGE_PHOTOS.default;
}

// ─── Map helpers ──────────────────────────────────────────────────────────────
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [center, zoom]);
  return null;
}

const getStatusIcon = (status) => {
  const colors = { Safe: '#10b981', Warning: '#f59e0b', Critical: '#ef4444' };
  const color = colors[status] || '#10b981';
  return L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 0 16px ${color},0 2px 8px rgba(0,0,0,0.5);cursor:pointer;"></div>`,
    iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -10]
  });
};

const UserLocationIcon = L.divIcon({
  className: '',
  html: `<div style="position:relative;width:24px;height:24px;">
    <div style="position:absolute;inset:-6px;border-radius:50%;background:rgba(59,130,246,0.2);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>
    <div style="position:relative;width:24px;height:24px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 20px rgba(59,130,246,0.8);"></div>
  </div>`,
  iconSize: [24, 24], iconAnchor: [12, 12]
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function BridgeLocator() {
  const [bridges, setBridges] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [zoom, setZoom] = useState(5);
  const [nearestBridge, setNearestBridge] = useState(null);
  const [selectedBridge, setSelectedBridge] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await bridgeService.getAll();
        const bridgeData = response.data.filter(b => b.latitude && b.longitude);
        setBridges(bridgeData);

        if (bridgeData.length > 0) {
          setMapCenter([bridgeData[0].latitude, bridgeData[0].longitude]);
          setZoom(10);
        }

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              setUserLocation([latitude, longitude]);
              setMapCenter([latitude, longitude]);
              setZoom(11);

              if (bridgeData.length > 0) {
                let minDist = Infinity;
                let closest = null;
                bridgeData.forEach(bridge => {
                  const dist = Math.sqrt(
                    Math.pow(bridge.latitude - latitude, 2) +
                    Math.pow(bridge.longitude - longitude, 2)
                  );
                  if (dist < minDist) { minDist = dist; closest = bridge; }
                });
                setNearestBridge(closest);
              }
            },
            (err) => {
              setLocationError('Location access denied. Showing all bridges.');
              console.warn('Geolocation error:', err);
            }
          );
        }
      } catch (err) {
        console.error('Failed to fetch bridges:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleRecenter = () => {
    if (userLocation) { setMapCenter([...userLocation]); setZoom(13); }
  };

  if (loading) return (
    <div className="flex h-full items-center justify-center flex-col gap-4">
      <Loader2 className="animate-spin text-saas-primary w-10 h-10" />
      <p className="text-slate-400 text-sm">Loading GPS data...</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white">GPS Bridge Locator</h1>
          <p className="text-slate-400 text-sm">Real-time tracking of infrastructure near your location.</p>
        </div>
        <div className="flex items-center gap-3">
          {locationError && (
            <span className="text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <AlertTriangle size={12} /> {locationError}
            </span>
          )}
          {userLocation && (
            <button
              onClick={handleRecenter}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-saas-primary/10 border border-white/10 hover:border-saas-primary/30 transition-all"
            >
              <Navigation size={16} className="text-saas-primary" />
              My Location
            </button>
          )}
        </div>
      </div>

      {/* ── Main Grid ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">

        {/* ── Map ────────────────────────────────────────────────────────── */}
        <div className="lg:col-span-3 bg-saas-card border border-saas-border rounded-2xl relative shadow-2xl" style={{ height: '520px' }}>
          <MapContainer
            center={mapCenter}
            zoom={zoom}
            style={{ height: '520px', width: '100%' }}
            zoomControl={false}
          >
            <ChangeView center={mapCenter} zoom={zoom} />
            <TileLayer
              attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            {userLocation && (
              <Marker position={userLocation} icon={UserLocationIcon}>
                <Popup>{<div className="font-bold text-slate-800 text-sm p-1">📍 You are here</div>}</Popup>
              </Marker>
            )}

            {bridges.map(bridge => (
              <Marker
                key={bridge._id}
                position={[bridge.latitude, bridge.longitude]}
                icon={getStatusIcon(bridge.healthStatus || bridge.status || 'Safe')}
                eventHandlers={{ click: () => setSelectedBridge(bridge) }}
              >
                <Popup>{
                  <div style={{ minWidth: 220, fontFamily: 'system-ui' }}>
                    {/* Popup Bridge Photo */}
                    <div style={{ height: 100, borderRadius: 8, overflow: 'hidden', marginBottom: 10 }}>
                      <img
                        src={getBridgePhoto(bridge._id)}
                        alt={bridge.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => { e.target.src = BRIDGE_PHOTOS.default; }}
                      />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b', marginBottom: 4 }}>{bridge.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>📍 {bridge.location}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: 11, color: '#64748b' }}>Health Score</span>
                      <strong style={{ fontSize: 13, color: '#1e293b' }}>{bridge.healthScore ?? 0}/100</strong>
                    </div>
                    <a
                      href={`/dashboard?bridge=${bridge._id}`}
                      style={{ display: 'block', width: '100%', textAlign: 'center', background: '#3b82f6', color: 'white', padding: '8px 0', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}
                    >
                      View Live Data →
                    </a>
                  </div>
                }</Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Custom Zoom Controls */}
          <div className="absolute top-4 right-4 z-[1000]">
            <div className="bg-saas-dark/90 backdrop-blur-md border border-white/10 p-1.5 rounded-xl flex flex-col gap-1">
              <button onClick={() => setZoom(z => Math.min(z + 1, 18))} className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-lg text-lg font-bold transition-colors">+</button>
              <div className="h-px bg-white/10" />
              <button onClick={() => setZoom(z => Math.max(z - 1, 3))} className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-lg text-lg font-bold transition-colors">−</button>
            </div>
          </div>

          {/* Active Bridge Count */}
          <div className="absolute bottom-4 left-4 z-[1000] bg-saas-dark/90 backdrop-blur-md border border-white/10 px-3 py-2 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-white font-medium">{bridges.length} bridges monitored</span>
            </div>
          </div>
        </div>

        {/* ── Side Panel ─────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4" style={{ maxHeight: '520px', overflowY: 'auto' }}>

          {/* Nearest Bridge */}
          {nearestBridge && (
            <div className="bg-saas-card border border-saas-primary/30 rounded-2xl overflow-hidden shadow-lg flex-shrink-0">
              <div className="relative h-28 overflow-hidden">
                <img
                  src={getBridgePhoto(nearestBridge._id)}
                  alt={nearestBridge.name}
                  className="w-full h-full object-cover"
                  onError={e => { e.target.src = BRIDGE_PHOTOS.default; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-saas-card via-saas-card/30 to-transparent" />
                <div className="absolute top-2 left-3 flex items-center gap-1.5 bg-saas-primary/80 backdrop-blur-sm px-2 py-1 rounded-full">
                  <Navigation size={10} className="text-white" />
                  <span className="text-[9px] text-white font-bold uppercase tracking-wider">Nearest</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-white font-bold text-sm leading-tight">{nearestBridge.name}</h3>
                <p className="text-slate-500 text-xs mt-0.5 flex items-center gap-1">
                  <MapPin size={10} /> {nearestBridge.location}
                </p>
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                  <div>
                    <p className="text-[9px] text-slate-600 uppercase tracking-wider">Health</p>
                    <StatusText status={nearestBridge.healthStatus || nearestBridge.status || 'Safe'} />
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-600 uppercase tracking-wider">Score</p>
                    <p className="text-lg font-black text-white">{nearestBridge.healthScore ?? 0}</p>
                  </div>
                </div>
                <Link
                  to={`/dashboard?bridge=${nearestBridge._id}`}
                  className="flex items-center justify-center gap-1.5 w-full bg-saas-primary hover:bg-blue-600 text-white py-2 rounded-xl text-xs font-bold transition-all mt-3"
                >
                  <Activity size={12} /> Monitor Live
                </Link>
              </div>
            </div>
          )}

          {/* All Bridges List */}
          <div className="bg-saas-card border border-saas-border rounded-2xl p-4 flex-1 flex flex-col min-h-0">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex-shrink-0">All Bridges</h3>
            <div className="space-y-2 overflow-y-auto flex-1">
              {bridges.map(bridge => {
                const status = bridge.healthStatus || bridge.status || 'Safe';
                const dotColor = status === 'Safe' ? 'bg-emerald-400' : status === 'Warning' ? 'bg-amber-400' : 'bg-red-400';
                return (
                  <button
                    key={bridge._id}
                    onClick={() => { setMapCenter([bridge.latitude, bridge.longitude]); setZoom(15); setSelectedBridge(bridge); }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-all text-left group border border-transparent hover:border-white/5"
                  >
                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={getBridgePhoto(bridge._id)}
                        alt={bridge.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        onError={e => { e.target.src = BRIDGE_PHOTOS.default; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold truncate">{bridge.name}</p>
                      <p className="text-slate-500 text-[10px] truncate">{bridge.location}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 justify-end mb-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                        <span className="text-[9px] text-slate-500">{status}</span>
                      </div>
                      <p className="text-xs font-bold text-white">{bridge.healthScore ?? 0}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="bg-saas-card border border-saas-border rounded-2xl p-4 flex-shrink-0">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">Status Legend</h3>
            <div className="space-y-2">
              {[
                { label: 'Safe — Healthy', color: 'bg-emerald-400', glow: 'shadow-[0_0_8px_#10b981]' },
                { label: 'Warning — Monitor', color: 'bg-amber-400', glow: 'shadow-[0_0_8px_#f59e0b]' },
                { label: 'Critical — Closed', color: 'bg-red-400', glow: 'shadow-[0_0_8px_#ef4444]' },
                { label: 'Your Location', color: 'bg-blue-500', glow: 'shadow-[0_0_8px_#3b82f6]' },
              ].map(({ label, color, glow }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <div className={`w-3 h-3 rounded-full ${color} ${glow} flex-shrink-0`} />
                  <span className="text-[11px] text-slate-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusText({ status }) {
  const colors = { Safe: 'text-emerald-400', Warning: 'text-amber-400', Critical: 'text-red-400' };
  return <p className={`text-xs font-bold ${colors[status] || 'text-white'}`}>{status}</p>;
}
