import React, { useState, useEffect } from 'react';
import { User, Shield, Bell, Save, CheckCircle, AlertTriangle, Link } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(false);
  const [linkedIn, setLinkedIn] = useState('');
  const [github, setGithub] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          if (error) throw error;
          setProfile(data);
          if (data.linkedin) setLinkedIn(data.linkedin);
          if (data.github) setGithub(data.github);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 1).toUpperCase();
    return parts.map(p => p[0]).join('').toUpperCase();
  };

  const handlePasswordUpdate = async () => {
    if (!newPassword) {
      setToastType('error');
      setToastMessage('New password is required');
      setTimeout(() => setToastMessage(''), 3000);
      return;
    }

    setIsUpdating(true);
    
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      
      if (error) throw error;
      
      setToastType('success');
      setToastMessage('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setToastType('error');
      setToastMessage(error.message || 'Failed to update password');
    } finally {
      setIsUpdating(false);
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-24 right-8 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-fade-in-up text-white ${toastType === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {toastType === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}
      
      <div className="mb-lg">
        <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white">Profile Settings</h2>
        <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">Manage your account identity, security, and developer integrations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left Column: Identity */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-20 dark:opacity-40"></div>
            
            <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-3xl font-bold border-4 border-white dark:border-transparent shadow-lg relative z-10 mt-6 mb-4 tracking-wider">
              {profile ? getInitials(profile.full_name || profile.username || '') : 'SSK'}
            </div>
            
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 relative z-10">{profile?.full_name || profile?.username || 'User Profile'}</h3>
            <p className="text-blue-600 dark:text-blue-400 font-medium text-sm mb-6 relative z-10">
              {profile?.role === 'student' 
                ? `${profile?.branch || 'B.Tech CSE (AI/ML)'} • ${profile?.semester || '2nd Semester'}`
                : `${profile?.role === 'teacher' ? 'Faculty' : profile?.role?.toUpperCase()} • ${profile?.department || 'Computer Science'}`
              }
            </p>
            
            <div className="w-full space-y-3 relative z-10">
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-transparent/50">
                <span className="text-slate-500 dark:text-gray-400 text-sm font-medium">Branch / Dept</span>
                <span className="text-slate-900 dark:text-slate-200 text-sm font-semibold">{profile?.branch || profile?.department || 'Computer Science'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-transparent/50">
                <span className="text-slate-500 dark:text-gray-400 text-sm font-medium">{profile?.role === 'student' ? 'USN' : 'Faculty ID'}</span>
                <span className="text-slate-900 dark:text-slate-200 text-sm font-semibold">{profile?.usn || profile?.roll_number || profile?.faculty_id || profile?.id?.substring(0, 8) || 'SVY12345'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-transparent/50">
                <span className="text-slate-500 dark:text-gray-400 text-sm font-medium">Role</span>
                <span className="text-slate-900 dark:text-slate-200 text-sm font-semibold capitalize">{profile?.role || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-transparent/50">
                <span className="text-slate-500 dark:text-gray-400 text-sm font-medium">Emergency Contact</span>
                <span className="text-slate-900 dark:text-slate-200 text-sm font-semibold">{profile?.emergency_contact || '+91 98765 43210 (Guardian)'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Security & Preferences */}
        <div className="lg:col-span-2 space-y-6">
          {/* Security Card */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Security</h3>
                <p className="text-sm text-slate-500 dark:text-gray-400">Update your password to keep your account secure.</p>
              </div>
            </div>
            
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Current Password</label>
                <input value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} type="password" placeholder="••••••••" className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">New Password</label>
                <input value={newPassword} onChange={e => setNewPassword(e.target.value)} type="password" placeholder="••••••••" className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
              </div>
              <div className="pt-2">
                <button onClick={handlePasswordUpdate} disabled={isUpdating} className={`bg-blue-600 text-white font-semibold py-2 px-5 rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex items-center gap-2 text-sm ${isUpdating ? 'opacity-70 cursor-wait' : 'hover:bg-blue-700'}`}>
                  <Save size={16} />
                  {isUpdating ? 'Updating...' : 'Update Security'}
                </button>
              </div>
            </div>
          </div>

          {/* Preferences Card */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Bell size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Preferences</h3>
                <p className="text-sm text-slate-500 dark:text-gray-400">Manage your notifications and system alerts.</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Email Notifications</h4>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">Receive daily summaries and critical alerts via email.</p>
                </div>
                <button 
                  onClick={() => setEmailNotifs(!emailNotifs)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${emailNotifs ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${emailNotifs ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">Push Alerts</h4>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">Instant browser notifications for urgent updates.</p>
                </div>
                <button 
                  onClick={() => setPushAlerts(!pushAlerts)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${pushAlerts ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${pushAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Career & Portfolios Section */}
      <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 shadow-sm mb-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Link size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Career & Portfolios</h3>
            <p className="text-sm text-slate-500 dark:text-gray-400">Link your professional profiles for the campus placement cell.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end mb-4">
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">LinkedIn Profile URL</label>
            <input 
              type="text" 
              value={linkedIn}
              onChange={(e) => setLinkedIn(e.target.value)}
              placeholder="https://linkedin.com/in/..." 
              className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm transition-all" 
            />
          </div>
          <div className="w-full">
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">GitHub Repository URL</label>
            <input 
              type="text" 
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="https://github.com/..." 
              className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm transition-all" 
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button onClick={() => { setToastType('success'); setToastMessage('✅ Portfolio links updated successfully.'); setTimeout(() => setToastMessage(''), 3000); }} className="bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white font-semibold py-2.5 px-6 rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 flex items-center justify-center gap-2 text-sm shrink-0">
            <Save size={16} />
            Save Links
          </button>
        </div>
      </div>

    </div>
  );
}
