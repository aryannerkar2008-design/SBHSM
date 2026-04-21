import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Mail, Lock, ArrowRight, AlertCircle, Shield, Eye, EyeOff, MapPin, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@sbhms.com');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen text-white font-sans flex overflow-hidden relative" style={{ background: '#060d1a' }}>

      {/* ── Left: Cinematic Bridge Panel ─────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        {/* Full bridge background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=1200&auto=format&fit=crop&q=80')` }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(6,13,26,0.6) 0%, rgba(6,13,26,0.3) 50%, rgba(6,13,26,0.7) 100%)' }} />
        {/* Bottom strong gradient */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(6,13,26,0.95) 0%, transparent 50%)' }} />

        {/* Blue glow accent */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)]">
            <Activity size={22} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-wide text-white">SBHMS</span>
        </div>

        {/* Live Bridge Status Cards */}
        <div className="relative z-10 space-y-3 mb-8">
          {[
            { name: 'Golden Gate Bridge', location: 'San Francisco, CA', status: 'Safe', score: 92 },
            { name: 'Brooklyn Bridge', location: 'New York, NY', status: 'Warning', score: 78 },
          ].map((b, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl"
              style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className={`w-2 h-2 rounded-full flex-shrink-0 animate-pulse ${b.status === 'Safe' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{b.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <MapPin size={9} className="text-slate-400" />
                  <p className="text-slate-400 text-[10px] truncate">{b.location}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-sm font-black ${b.status === 'Safe' ? 'text-emerald-400' : 'text-amber-400'}`}>{b.score}</p>
                <p className="text-slate-500 text-[9px]">/ 100</p>
              </div>
            </div>
          ))}

          <div className="text-center pt-1">
            <p className="text-slate-400 text-xs flex items-center justify-center gap-1.5">
              <Wifi size={11} className="text-saas-primary" />
              <span>Monitoring <strong className="text-white">450+</strong> bridges worldwide in real-time</span>
            </p>
          </div>
        </div>

        {/* Bottom tagline */}
        <div className="relative z-10">
          <h2 className="text-4xl font-black text-white leading-tight mb-3">
            Infrastructure<br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(90deg, #3b82f6, #67e8f9)' }}>
              Intelligence.
            </span>
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
            Real-time IoT sensors, GPS tracking, and AI health scoring for the world's most critical structures.
          </p>
        </div>
      </div>

      {/* ── Right: Login Form ─────────────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-sm relative z-10">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <Activity size={22} className="text-white" />
            </div>
            <span className="font-bold text-2xl tracking-wide">SBHMS</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Welcome back</h1>
            <p className="text-slate-500 text-sm">Sign in to access the monitoring system.</p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 text-sm">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-saas-primary transition-colors" size={17} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-slate-600 text-sm focus:outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    '--tw-ring-color': '#3b82f6'
                  }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                  placeholder="admin@sbhms.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-saas-primary transition-colors" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-xl pl-11 pr-12 py-3.5 text-white placeholder-slate-600 text-sm focus:outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(59,130,246,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full text-white py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2.5 mt-2 disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}
              onMouseEnter={e => !loading && (e.target.style.boxShadow = '0 0 30px rgba(59,130,246,0.5)')}
              onMouseLeave={e => (e.target.style.boxShadow = '0 0 20px rgba(59,130,246,0.3)')}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={17} /></>
              )}
            </button>
          </form>

          {/* Demo fill */}
          <div
            className="mt-5 p-4 rounded-2xl cursor-pointer hover:border-saas-primary/40 transition-all group"
            style={{ background: 'rgba(59,130,246,0.05)', border: '1px dashed rgba(59,130,246,0.2)' }}
            onClick={fillDemo}
            title="Click to fill demo credentials"
          >
            <div className="flex items-center gap-2 mb-2">
              <Shield size={13} className="text-saas-primary" />
              <span className="text-xs font-bold text-saas-primary uppercase tracking-wider">Demo Credentials</span>
            </div>
            <div className="space-y-1 text-xs text-slate-500 font-mono">
              <p>📧 admin@sbhms.com</p>
              <p>🔑 password123</p>
            </div>
            <p className="text-[10px] text-slate-600 mt-2 group-hover:text-slate-400 transition-colors">Click to auto-fill →</p>
          </div>

          {/* Footer link */}
          <p className="text-center text-slate-600 text-xs mt-8">
            <Link to="/" className="hover:text-slate-400 transition-colors">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
