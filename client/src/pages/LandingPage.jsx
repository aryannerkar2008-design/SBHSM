import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Activity, ChevronRight, BarChart2, Globe, Cpu, BellRing, MapPin, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Beautiful real bridge photos from Unsplash
const BRIDGE_BG_IMAGES = [
  'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=1920&auto=format&fit=crop&q=80', // Golden Gate at night
  'https://images.unsplash.com/photo-1522083165195-3424ed129620?w=1920&auto=format&fit=crop&q=80', // Brooklyn Bridge cables
  'https://images.unsplash.com/photo-1448317971280-6c74e016e49c?w=1920&auto=format&fit=crop&q=80', // Brooklyn Bridge aerial
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-saas-dark text-white font-sans selection:bg-saas-primary/30 overflow-x-hidden">

      {/* ── Cinematic Bridge Hero Background ─────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Primary bridge image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=1920&auto=format&fit=crop&q=80')` }}
        />
        {/* Dark overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-saas-dark/60 via-saas-dark/80 to-saas-dark" />
        {/* Color glow orbs */}
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-saas-primary/15 blur-[120px] animate-pulse-glow" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-cyan-500/10 blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] rounded-full bg-blue-500/8 blur-[150px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
      </div>

      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <nav className="relative z-10 container mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-premium-gradient flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
            <Activity size={24} className="text-white" />
          </div>
          <span className="font-bold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            SBHMS
          </span>
        </div>

        <div className="flex items-center gap-8">
          <Link to="/login" className="text-slate-400 hover:text-white font-medium transition-colors">
            {user ? 'Dashboard' : 'Log in'}
          </Link>
          <Link
            to={user ? "/dashboard" : "/login"}
            className="bg-white text-saas-dark hover:bg-slate-200 px-6 py-2.5 rounded-full font-bold transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
          >
            {user ? 'Go to App' : 'Request Demo'}
          </Link>
        </div>
      </nav>

      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <main className="relative z-10 container mx-auto px-6 pt-16 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-sm font-medium text-blue-400 mb-8 reveal" style={{ animationDelay: '0.1s' }}>
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            Next-Gen Structural Health AI • GPS Monitoring
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[0.9] reveal" style={{ animationDelay: '0.2s' }}>
            Bridges that <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-saas-primary via-blue-400 to-cyan-300">
              Talk to You.
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed reveal" style={{ animationDelay: '0.3s' }}>
            Advanced IoT sensor fusion, GPS tracking, and predictive ML to ensure the safety of the world's most critical infrastructure.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 reveal" style={{ animationDelay: '0.4s' }}>
            <Link
              to={user ? "/dashboard" : "/login"}
              className="w-full sm:w-auto bg-premium-gradient text-white px-10 py-5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 shadow-glow hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-1"
            >
              Start Monitoring <ChevronRight size={22} />
            </Link>
            <Link
              to="/dashboard/locator"
              className="w-full sm:w-auto glass-card hover:bg-white/[0.08] text-white px-10 py-5 rounded-2xl font-bold text-lg transition-all border border-white/10 flex items-center justify-center gap-3"
            >
              <MapPin size={20} className="text-saas-primary" />
              GPS Bridge Locator
            </Link>
          </div>
        </div>

        {/* ── Bridge Photo Strip ─────────────────────────────────────────── */}
        <div className="mt-24 reveal" style={{ animationDelay: '0.5s' }}>
          <p className="text-center text-xs text-slate-500 uppercase tracking-widest font-bold mb-6">Monitoring Infrastructure Worldwide</p>
          <div className="grid grid-cols-3 gap-4 max-w-5xl mx-auto">
            {[
              { img: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&auto=format&fit=crop&q=80', name: 'Golden Gate', status: 'Safe', score: 92 },
              { img: 'https://images.unsplash.com/photo-1448317971280-6c74e016e49c?w=600&auto=format&fit=crop&q=80', name: 'Brooklyn Bridge', status: 'Warning', score: 78 },
              { img: 'https://images.unsplash.com/photo-1470723346997-5d62c93ae6f4?w=600&auto=format&fit=crop&q=80', name: 'River Cross', status: 'Safe', score: 88 },
            ].map((bridge, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden group aspect-[4/3]">
                <img
                  src={bridge.img}
                  alt={bridge.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-saas-dark via-saas-dark/30 to-transparent" />
                {/* Live pulse indicator */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${bridge.status === 'Safe' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span className="text-[10px] text-white font-medium">{bridge.status}</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-bold text-sm">{bridge.name}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Wifi size={10} className="text-saas-primary" />
                        <span className="text-[10px] text-slate-300">Live Monitoring</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-black text-xl">{bridge.score}</p>
                      <p className="text-[10px] text-slate-400">/ 100</p>
                    </div>
                  </div>
                  {/* Health bar */}
                  <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bridge.status === 'Safe' ? 'bg-emerald-400' : 'bg-amber-400'}`}
                      style={{ width: `${bridge.score}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ── Stats Grid ────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-24 border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 max-w-6xl mx-auto">
            {[
              { label: 'Live Sensors', value: '14,200+' },
              { label: 'Bridges Monitored', value: '450+' },
              { label: 'Prediction Accuracy', value: '99.4%' },
              { label: 'Alert Latency', value: '< 2.4s' }
            ].map((stat, i) => (
              <div key={i} className="text-center group">
                <h4 className="text-4xl md:text-5xl font-black text-white mb-2 group-hover:text-saas-primary transition-colors">{stat.value}</h4>
                <p className="text-slate-500 font-medium tracking-widest uppercase text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <section className="relative z-10 py-32">
        {/* Section bridge background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-5"
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1583524505974-6facd53f4597?w=1920&auto=format&fit=crop&q=80')` }}
          />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Designed for Resilience.</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Our platform combines hardware reliability with state-of-the-art AI analytics.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard icon={<Globe className="text-blue-400" size={28} />} title="GPS Tracking" desc="Real-time GPS positioning of every bridge on an interactive satellite map. Find infrastructure near you instantly." />
            <FeatureCard icon={<Cpu className="text-indigo-400" size={28} />} title="Edge AI Analysis" desc="Machine learning models run directly on sensors for sub-second anomaly detection and noise filtering." />
            <FeatureCard icon={<BellRing className="text-emerald-400" size={28} />} title="Predictive Alerts" desc="Receive early-warning notifications weeks before structural integrity issues become visible to the human eye." />
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 py-20 border-t border-white/5">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex items-center gap-3">
            <Activity size={24} className="text-saas-primary" />
            <span className="font-bold text-xl tracking-tight">SBHMS</span>
          </div>
          <div className="flex gap-10 text-slate-500 font-medium">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-slate-600 text-sm">© 2024 SBHMS Global Infrastructure Group.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="glass-card p-10 rounded-[2.5rem] group hover:border-saas-primary/30 transition-all duration-500">
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 group-hover:bg-saas-primary/10">
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-4">{title}</h3>
      <p className="text-slate-400 leading-relaxed text-lg">{desc}</p>
    </div>
  );
}
