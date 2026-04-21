import { useState } from 'react';
import { User, Lock, Shield, Save, Bell, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || 'Admin Engineer',
    email: user?.email || 'admin@sbhms.com',
    role: user?.role || 'System Administrator',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      if (activeTab === 'security') {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">System Settings</h1>
          <p className="text-slate-400 text-sm">Manage your profile, security, and application preferences.</p>
        </div>
      </div>

      <div className="bg-saas-card border border-saas-border rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-saas-dark/50 border-b md:border-b-0 md:border-r border-saas-border p-4 space-y-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'profile' ? 'bg-saas-primary text-white shadow-lg shadow-saas-primary/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <User size={18} />
            Profile Details
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'security' ? 'bg-saas-primary text-white shadow-lg shadow-saas-primary/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Lock size={18} />
            Security & Password
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'privacy' ? 'bg-saas-primary text-white shadow-lg shadow-saas-primary/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield size={18} />
            Privacy Settings
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'notifications' ? 'bg-saas-primary text-white shadow-lg shadow-saas-primary/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bell size={18} />
            Notifications
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 lg:p-10">
          <form onSubmit={handleSave}>
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Profile Details</h2>
                  <p className="text-sm text-slate-400">Update your personal information and contact details.</p>
                </div>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-2xl bg-saas-primary/20 flex items-center justify-center text-saas-primary text-2xl font-bold border border-saas-primary/30">
                    {profileData.name?.[0]?.toUpperCase()}
                  </div>
                  <button type="button" className="px-4 py-2 bg-saas-dark border border-saas-border hover:border-saas-primary text-sm text-white rounded-lg transition-colors">
                    Upload New Avatar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-saas-primary focus:ring-1 focus:ring-saas-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Email Address</label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-saas-primary focus:ring-1 focus:ring-saas-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium text-slate-300">Job Role / Title</label>
                    <input
                      type="text"
                      value={profileData.role}
                      onChange={(e) => setProfileData({...profileData, role: e.target.value})}
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-slate-400 cursor-not-allowed focus:outline-none"
                      disabled
                    />
                    <p className="text-xs text-slate-500 mt-1">Roles can only be changed by system super-administrators.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Security & Password</h2>
                  <p className="text-sm text-slate-400">Update your password and secure your account.</p>
                </div>

                <div className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      placeholder="••••••••"
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-saas-primary focus:ring-1 focus:ring-saas-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">New Password</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      placeholder="••••••••"
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-saas-primary focus:ring-1 focus:ring-saas-primary transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      placeholder="••••••••"
                      className="w-full bg-saas-dark border border-saas-border rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-saas-primary focus:ring-1 focus:ring-saas-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Privacy Settings</h2>
                  <p className="text-sm text-slate-400">Control your telemetry data sharing and visibility.</p>
                </div>

                <div className="space-y-4">
                  <label className="flex items-start gap-4 p-4 bg-saas-dark border border-saas-border rounded-xl cursor-pointer hover:border-saas-primary/50 transition-colors">
                    <input type="checkbox" className="mt-1 w-4 h-4 text-saas-primary rounded border-saas-border bg-transparent focus:ring-saas-primary focus:ring-2" defaultChecked />
                    <div>
                      <p className="text-sm font-medium text-white">Share Telemetry Data</p>
                      <p className="text-xs text-slate-400 mt-0.5">Allow anonymous bridge telemetry data to be shared with engineering partners for AI model training.</p>
                    </div>
                  </label>
                  
                  <label className="flex items-start gap-4 p-4 bg-saas-dark border border-saas-border rounded-xl cursor-pointer hover:border-saas-primary/50 transition-colors">
                    <input type="checkbox" className="mt-1 w-4 h-4 text-saas-primary rounded border-saas-border bg-transparent focus:ring-saas-primary focus:ring-2" defaultChecked />
                    <div>
                      <p className="text-sm font-medium text-white">Public Bridge Directory</p>
                      <p className="text-xs text-slate-400 mt-0.5">Show your managed bridges in the public community directory.</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Notifications</h2>
                  <p className="text-sm text-slate-400">Manage how you receive critical system alerts.</p>
                </div>

                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 bg-saas-dark border border-saas-border rounded-xl cursor-pointer hover:border-saas-primary/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-white">Critical Alerts (SMS)</p>
                      <p className="text-xs text-slate-400 mt-0.5">Receive text messages for structural emergencies.</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-saas-primary rounded" defaultChecked />
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-saas-dark border border-saas-border rounded-xl cursor-pointer hover:border-saas-primary/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-white">Warning Digest (Email)</p>
                      <p className="text-xs text-slate-400 mt-0.5">Receive a daily email summary of all system warnings.</p>
                    </div>
                    <input type="checkbox" className="w-4 h-4 text-saas-primary rounded" defaultChecked />
                  </label>
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-saas-border flex items-center justify-end gap-4">
              {saved && (
                <span className="text-emerald-400 text-sm font-medium flex items-center gap-2 animate-in fade-in">
                  <Shield size={14} /> Settings Saved
                </span>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-saas-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-saas-primary/20 disabled:opacity-50"
              >
                {loading ? <span className="animate-spin text-xl">◌</span> : <Save size={16} />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
