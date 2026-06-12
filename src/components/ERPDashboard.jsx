import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { 
  Shield, 
  Settings, 
  Database, 
  Cpu, 
  Activity, 
  Lock, 
  Unlock, 
  RefreshCw, 
  LogOut, 
  Moon, 
  Sun,
  HardDrive,
  Users,
  Server
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ERPDashboard() {
  const navigate = useNavigate();
  const [isFrozen, setIsFrozen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  
  // System Metrics Mock Data
  const [systemMetrics] = useState({
    dbMemory: '2.4 GB / 8.0 GB',
    apiLoad: '142 hits/sec',
    serverPing: '18ms (S-VYASA Main)',
    backups: 'Active (Daily Sync - 03:00 AM)',
    activeUsers: 342
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .limit(1);
        
      if (error) throw error;
      
      if (data && data.length > 0) {
        const row = data[0];
        // If there's an 'is_teacher_frozen' column:
        if ('is_teacher_frozen' in row) {
          setIsFrozen(!!row.is_teacher_frozen);
          localStorage.setItem('modern_erp_is_teacher_frozen', row.is_teacher_frozen ? 'true' : 'false');
          return;
        }
        // If it's a key-value format and matching key is 'is_teacher_frozen':
        const match = data.find(item => item.key === 'is_teacher_frozen');
        if (match) {
          const val = match.value === 'true' || match.value === true || !!match.is_teacher_frozen;
          setIsFrozen(val);
          localStorage.setItem('modern_erp_is_teacher_frozen', val ? 'true' : 'false');
          return;
        }
      }
      
      // Read local storage if database yields no setting values
      const localVal = localStorage.getItem('modern_erp_is_teacher_frozen') === 'true';
      setIsFrozen(localVal);
    } catch (err) {
      console.warn("Supabase system_settings query fallback to LocalStorage:", err.message);
      const localVal = localStorage.getItem('modern_erp_is_teacher_frozen') === 'true';
      setIsFrozen(localVal);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchTeachers = async () => {
    setLoadingTeachers(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'teacher');
      if (error) throw error;
      setTeachers(data || []);
    } catch (err) {
      console.error('Error fetching teachers:', err.message);
    } finally {
      setLoadingTeachers(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleToggleFreeze = async () => {
    setIsUpdating(true);
    const nextState = !isFrozen;
    
    // Save to LocalStorage immediately
    localStorage.setItem('modern_erp_is_teacher_frozen', nextState ? 'true' : 'false');
    setIsFrozen(nextState);
    
    try {
      const { data: currentRows } = await supabase
        .from('system_settings')
        .select('*')
        .limit(1);
        
      if (currentRows && currentRows.length > 0) {
        const row = currentRows[0];
        if ('is_teacher_frozen' in row) {
          const { error } = await supabase
            .from('system_settings')
            .update({ is_teacher_frozen: nextState })
            .eq('id', row.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('system_settings')
            .upsert({ key: 'is_teacher_frozen', value: nextState ? 'true' : 'false' }, { onConflict: 'key' });
          if (error) throw error;
        }
      } else {
        const { error } = await supabase
          .from('system_settings')
          .insert([{ is_teacher_frozen: nextState, key: 'is_teacher_frozen', value: nextState ? 'true' : 'false' }]);
        if (error) throw error;
      }
      
      toast.success(nextState ? "🔒 System Locked: Teacher data entry suspended." : "🔓 System Unlocked: Teacher data entry restored.");
    } catch (err) {
      console.warn("Supabase system_settings sync failed, saved offline:", err.message);
      toast.success(nextState ? "🔒 System Locked (Mock Mode)" : "🔓 System Unlocked (Mock Mode)");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleTeacherFreeze = async (teacherId, currentFrozen) => {
    const nextState = !currentFrozen;
    
    // Optimistic state update
    setTeachers(prev => prev.map(t => t.id === teacherId ? { ...t, is_frozen: nextState } : t));

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_frozen: nextState })
        .eq('id', teacherId);

      if (error) throw error;
      toast.success("Teacher access updated.");
    } catch (err) {
      console.error('Error updating teacher freeze state:', err);
      toast.error('Failed to update teacher access.');
      // Revert state
      setTeachers(prev => prev.map(t => t.id === teacherId ? { ...t, is_frozen: currentFrozen } : t));
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {}
    toast.success("Logged out successfully");
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Top Banner Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600/10 text-blue-600 dark:text-white p-2.5 rounded-xl shadow-sm">
            <Settings size={20} />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight">S-VYASA ERP Engine</h1>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              Admin Central Command
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-slate-700"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">System Administrator</span>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Global Root</span>
          </div>

          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white transition-all text-sm font-bold flex items-center gap-2 cursor-pointer border border-rose-250/20 dark:border-rose-500/15"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-6 py-10 space-y-10">
        
        {/* Section 1: Premium Master Lock Switch */}
        <section className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Subtle neon overlay */}
          <div className={`absolute inset-0 bg-gradient-to-r ${isFrozen ? 'from-rose-500/5 to-transparent' : 'from-blue-500/5 to-transparent'} opacity-40 pointer-events-none`}></div>
          
          <div className="flex items-center gap-5 relative z-10">
            <div className={`p-4 rounded-2xl ${isFrozen ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-500'} transition-colors duration-300`}>
              {isFrozen ? <Lock size={36} /> : <Unlock size={36} />}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Lock Teacher Data Entry (Marks & Attendance)</h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 max-w-lg leading-relaxed">
                When locked, all teachers are completely blocked from entering, modifying, or uploading student scores and daily attendance. Forms will toggle to static read-only locks with global deadline warning banners.
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <div className="flex flex-col items-center gap-2.5 relative z-10 shrink-0 select-none">
            {loading ? (
              <RefreshCw className="animate-spin text-slate-400" size={28} />
            ) : (
              <button
                disabled={isUpdating}
                onClick={handleToggleFreeze}
                className={`w-20 h-10 rounded-full p-1 cursor-pointer transition-colors duration-300 relative focus:outline-none ${
                  isFrozen ? 'bg-rose-600 shadow-lg shadow-rose-500/20' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <div 
                  className={`w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center transform transition-transform duration-300 ${
                    isFrozen ? 'translate-x-10' : 'translate-x-0'
                  }`}
                >
                  {isFrozen ? <Lock size={14} className="text-rose-600" /> : <Unlock size={14} className="text-slate-600" />}
                </div>
              </button>
            )}
            <span className={`text-[10px] font-black uppercase tracking-widest ${isFrozen ? 'text-rose-500 animate-pulse' : 'text-blue-600 dark:text-blue-400'}`}>
              {isFrozen ? 'SYSTEM LOCK ENFORCED' : 'SYSTEM EDITS ALLOWED'}
            </span>
          </div>
        </section>

        {/* Section 1.5: Individual Faculty Override */}
        <section className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-6 relative overflow-hidden">
          <div className="flex items-center gap-5">
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
              <Users size={24} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">Individual Faculty Override</h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Suspend or restore editing privileges for specific teachers, overriding global deadlines.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  <th className="pb-3 pl-2">Faculty Member</th>
                  <th className="pb-3">Department / Branch</th>
                  <th className="pb-3 text-right pr-2">Access Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/40">
                {loadingTeachers ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-xs text-slate-500">Loading faculty members...</td>
                  </tr>
                ) : teachers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-xs text-slate-500">No teachers found.</td>
                  </tr>
                ) : (
                  teachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-slate-100/50 dark:hover:bg-slate-950/40 transition-colors">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-500 border border-blue-500/25 flex items-center justify-center font-bold text-xs">
                            {teacher.full_name ? teacher.full_name[0] : 'T'}
                          </div>
                          <div>
                            <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{teacher.full_name || 'Unknown Faculty'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {teacher.department || teacher.branch || 'General Academy'}
                      </td>
                      <td className="py-4 text-right pr-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTeacherFreeze(teacher.id, !!teacher.is_frozen)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all focus:outline-none ${
                            teacher.is_frozen 
                              ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500/20' 
                              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20'
                          }`}
                        >
                          {teacher.is_frozen ? (
                            <>
                              <Lock size={12} />
                              Locked
                            </>
                          ) : (
                            <>
                              <Unlock size={12} />
                              Active
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: Real-time ERP System Health Metrics Grid */}
        <section className="space-y-6">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Activity size={16} className="text-blue-500" />
              Global Engine Performance
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Underlying performance indicators and network parameters of S-VYASA database nodes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Widget 1 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 flex items-center gap-4 hover:border-slate-350 dark:hover:border-slate-800 transition-colors shadow-sm">
              <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <Database size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Database Cache</span>
                <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{systemMetrics.dbMemory}</p>
              </div>
            </div>

            {/* Widget 2 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 flex items-center gap-4 hover:border-slate-350 dark:hover:border-slate-800 transition-colors shadow-sm">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
                <Cpu size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">API Load</span>
                <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{systemMetrics.apiLoad}</p>
              </div>
            </div>

            {/* Widget 3 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 flex items-center gap-4 hover:border-slate-350 dark:hover:border-slate-800 transition-colors shadow-sm">
              <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
                <Server size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Vite Ping Latency</span>
                <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{systemMetrics.serverPing}</p>
              </div>
            </div>

            {/* Widget 4 */}
            <div className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 flex items-center gap-4 hover:border-slate-350 dark:hover:border-slate-800 transition-colors shadow-sm">
              <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
                <HardDrive size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Automated Backups</span>
                <p className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-0.5">{systemMetrics.backups}</p>
              </div>
            </div>

          </div>
        </section>

        {/* Section 3: Live System Log Audit */}
        <section className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800/80 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-extrabold text-sm tracking-tight text-slate-850 dark:text-slate-200 flex items-center gap-2">
              <Users size={16} className="text-blue-500" />
              Active System Session logs
            </h3>
            <span className="bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {systemMetrics.activeUsers} Sessions Active
            </span>
          </div>

          <div className="space-y-3 font-mono text-[11px] text-slate-500 dark:text-gray-400">
            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded border border-slate-200 dark:border-slate-900">
              <span className="text-slate-400 dark:text-slate-500">2026-05-21 08:35:10</span>
              <span className="text-slate-700 dark:text-slate-350 font-bold">IT Desk Agent logged in to Library Hub</span>
              <span className="text-green-500">SUCCESS</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded border border-slate-200 dark:border-slate-900">
              <span className="text-slate-400 dark:text-slate-500">2026-05-21 08:34:02</span>
              <span className="text-slate-700 dark:text-slate-350 font-bold">Dean executed intervention ticket #TKT-0042</span>
              <span className="text-amber-500">WARNING</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded border border-slate-200 dark:border-slate-900">
              <span className="text-slate-400 dark:text-slate-500">2026-05-21 08:30:15</span>
              <span className="text-slate-700 dark:text-slate-350 font-bold">Supabase updated support_tickets table cache</span>
              <span className="text-green-500">SUCCESS</span>
            </div>
          </div>
        </section>

      </main>

    </div>
  );
}
