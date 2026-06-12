import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../supabaseClient';
import Overview from './Overview';
import Attendance from './Attendance';
import Marks from './Marks';
import Profile from './Profile';
import LeaveApprovalQueue from './LeaveApprovalQueue';
import LeaveRequests from './LeaveRequests';
import SupportCenter from './SupportCenter';
import LessonPlanner from './LessonPlanner';
import AcademicCalendar from './AcademicCalendar';
import TeacherInbox from './TeacherInbox';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  GraduationCap,
  User,
  HelpCircle,
  Search,
  Bell,
  Settings,
  Users,
  CheckCircle,
  XCircle,
  TrendingUp,
  LogOut,
  Moon,
  Sun,
  ClipboardList,
  Sparkles,
  CalendarDays,
  MessageSquare
} from 'lucide-react';


export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });
  const [activeTab, setActiveTab] = useState('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadQaCount, setUnreadQaCount] = useState(0);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [leaveSubTab, setLeaveSubTab] = useState('approve');
  const [isCompact, setIsCompact] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const notifRef = useRef(null);
  const settingsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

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
          if (!error && data) {
            setProfile(data);
          }
        }
      } catch (err) {
        console.error('Error fetching profile in dashboard:', err);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!profile?.id) return;
    const fetchUnreadQa = async () => {
      try {
        const { count, error } = await supabase
          .from('academic_qa')
          .select('*', { count: 'exact', head: true })
          .eq('teacher_id', profile.id)
          .eq('is_read', false)
          .is('answer_text', null);

        if (!error && count !== null) {
          setUnreadQaCount(count);
        }
      } catch (err) {
        console.error('Error fetching unread QA count:', err);
      }
    };
    
    fetchUnreadQa();
    const interval = setInterval(fetchUnreadQa, 5000);
    return () => clearInterval(interval);
  }, [profile]);

  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 1).toUpperCase();
    return parts.map(p => p[0]).join('').toUpperCase();
  };

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'student');

        if (fetchError) throw fetchError;
        setStudents(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Error during teacher logout:", err);
    }
    setStudents([]);
    setSearchQuery('');
    setActiveTab('Overview');
    navigate('/');
  };

  return (
    <div className="relative overflow-hidden bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-white font-body-base antialiased selection:bg-primary-container selection:text-on-primary-container h-screen flex overflow-hidden transition-colors">
      {/* SideNavBar */}
      <nav className="print:hidden hidden md:flex flex-col gap-sm p-md fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-slate-200 dark:border-transparent shadow-none z-50">
        <div className="mb-lg px-md">
          <img src="/svyasa-logo.png" alt="S-VYASA Logo" className="h-12 w-auto object-contain mb-6" onError={(e) => { e.target.style.display = 'none'; document.getElementById('logo-fallback-text-dashboard').style.display = 'block'; }} />
          <h2 id="logo-fallback-text-dashboard" className="text-xl font-bold tracking-tight leading-tight hidden mb-4">S-VYASA Deemed to be University</h2>
          <p className="opacity-70 font-body-sm text-body-sm mt-1">Academic Portal</p>
        </div>
        <div className="flex flex-col gap-2 flex-grow">
          <button onClick={() => setActiveTab('Overview')} className={activeTab === 'Overview' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button onClick={() => setActiveTab('Attendance')} className={activeTab === 'Attendance' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Calendar size={20} />
            <span>Attendance</span>
          </button>
          <button onClick={() => setActiveTab('Marks')} className={activeTab === 'Marks' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <GraduationCap size={20} />
            <span>Marks</span>
          </button>
          <button onClick={() => setActiveTab('Lesson Plan')} className={activeTab === 'Lesson Plan' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Sparkles size={20} />
            <span>Lesson Plan</span>
          </button>
          <button onClick={() => setActiveTab('Leave Requests')} className={activeTab === 'Leave Requests' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <ClipboardList size={20} />
            <span>Leave Requests</span>
          </button>
          <button onClick={() => setActiveTab('Academic Q&A')} className={activeTab === 'Academic Q&A' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <div className="flex items-center gap-md flex-1">
              <MessageSquare size={20} />
              <span>Academic Q&A</span>
            </div>
            {unreadQaCount > 0 && (
              <span className="flex items-center justify-center bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">
                {unreadQaCount}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab('Academic Calendar')} className={activeTab === 'Academic Calendar' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <CalendarDays size={20} />
            <span>Academic Calendar</span>
          </button>
          <button onClick={() => setActiveTab('Profile')} className={activeTab === 'Profile' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <User size={20} />
            <span>Profile</span>
          </button>
        </div>
        <div className="mt-auto space-y-2">
          <button onClick={() => setIsSupportOpen(true)} className="w-full flex items-center justify-center gap-2 bg-transparent border border-slate-300 dark:border-transparent text-slate-800 dark:text-gray-300 font-body-sm text-body-sm font-semibold py-2 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:ring-2 focus:ring-primary/50 focus:outline-none">
            <HelpCircle size={18} />
            Support
          </button>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-transparent border border-slate-300 dark:border-slate-800/50 text-slate-700 dark:text-gray-305 font-body-sm text-body-sm font-semibold py-2 px-4 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-805 transition-colors focus:ring-2 focus:ring-slate-500/50 focus:outline-none">
            <LogOut size={18} className="text-slate-500 dark:text-gray-400" />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 md:ml-64 h-screen relative">
        {/* TopAppBar */}
        <header className="print:hidden flex justify-between items-center px-lg h-16 fixed top-0 right-0 left-0 md:left-64 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-transparent shadow-none z-40">
          <div className="flex items-center flex-1 max-w-md">
            <div className="relative w-full group focus-within:ring-2 focus-within:ring-primary/30 rounded-lg">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-70 group-focus-within:text-primary dark:group-focus-within:text-brand-orange transition-colors" size={20} />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg pl-10 pr-4 py-2 font-body-sm text-body-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-0 transition-all" placeholder="Search students, classes... (Cmd+K)" type="text" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative focus:outline-none">
                {isDarkMode ? <Sun size={20} className="dark:text-brand-orange" /> : <Moon size={20} />}
              </button>
              <div className="relative" ref={notifRef}>
                <button onClick={() => { setIsNotifOpen(!isNotifOpen); setIsSettingsOpen(false); }} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative focus:outline-none">
                  <Bell size={20} className="dark:hover:text-brand-teal transition-colors" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary dark:bg-brand-orange rounded-full"></span>
                </button>
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-slate-200 dark:border-transparent overflow-hidden z-50 animate-fade-in-up">
                    <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-transparent bg-slate-50 dark:bg-gray-800/50">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">Recent Alerts</h3>
                      <button className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline focus:outline-none">Mark all read</button>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-700/50 max-h-[300px] overflow-y-auto">
                      <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer flex gap-3">
                        <div className="mt-1 w-2.5 h-2.5 bg-slate-500 rounded-full shrink-0 shadow-sm"></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">Critical: Pending Attendance for BTNX221</p>
                          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">2 mins ago</p>
                        </div>
                      </div>
                      <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer flex gap-3">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-emerald-500 rounded-full shrink-0 shadow-sm"></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">System: Welcome to EduCore Pro</p>
                          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">1 hr ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="relative" ref={settingsRef}>
                <button onClick={() => { setIsSettingsOpen(!isSettingsOpen); setIsNotifOpen(false); }} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none">
                  <Settings size={20} className="dark:hover:text-brand-teal transition-colors" />
                </button>
                {isSettingsOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-slate-200 dark:border-transparent overflow-hidden z-50 p-2 space-y-1 animate-fade-in-up">
                    <div className="flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 rounded-lg cursor-pointer" onClick={() => setIsCompact(!isCompact)}>
                      <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">Compact Data View</span>
                      <div className={`w-9 h-5 rounded-full transition-colors relative ${isCompact ? 'bg-emerald-500 rounded-full' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isCompact ? 'translate-x-4' : ''} shadow-sm`}></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 rounded-lg cursor-pointer" onClick={() => setIsHighContrast(!isHighContrast)}>
                      <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">High Contrast Mode</span>
                      <div className={`w-9 h-5 rounded-full transition-colors relative ${isHighContrast ? 'bg-emerald-500 rounded-full' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${isHighContrast ? 'translate-x-4' : ''} shadow-sm`}></div>
                      </div>
                    </div>
                    <div className="h-px bg-slate-200 dark:bg-slate-700 my-2 mx-2"></div>
                    <button
                      onClick={() => { setActiveTab('Profile'); setIsSettingsOpen(false); }}
                      className="w-full text-left p-2.5 hover:bg-blue-50 dark:hover:bg-blue-700/20 rounded-lg cursor-pointer text-sm font-bold text-blue-600 dark:text-blue-400 focus:outline-none transition-colors"
                    >
                      Go to Advanced Settings
                    </button>
                  </div>
                )}
              </div>
            </div>
            <button onClick={() => setActiveTab('Profile')} className="h-9 w-9 rounded-full bg-blue-600 dark:bg-brand-orange/20 text-white dark:text-brand-orange flex items-center justify-center border-2 border-transparent dark:border-brand-orange/30 hover:bg-blue-700 dark:hover:bg-brand-orange/30 transition-all font-bold tracking-wide text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:shadow-md shrink-0 shadow-[0_0_10px_rgba(251,146,60,0)] dark:hover:shadow-[0_0_10px_rgba(251,146,60,0.5)]">
              {profile ? getInitials(profile.full_name || profile.username || '') : 'SSK'}
            </button>
          </div>
        </header>

        {activeTab === 'Overview' && <Overview />}
        {activeTab === 'Attendance' && <Attendance students={students} loading={loading} error={error} searchQuery={searchQuery} />}
        {activeTab === 'Marks' && <Marks students={students} loading={loading} error={error} searchQuery={searchQuery} />}
        {activeTab === 'Lesson Plan' && <LessonPlanner />}
        {activeTab === 'Leave Requests' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Sub-tabs header */}
            <div className="pt-24 px-md md:px-lg max-w-[1440px] mx-auto w-full flex justify-start shrink-0 z-10">
              <div className="bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl flex gap-1 border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
                <button
                  onClick={() => setLeaveSubTab('approve')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                    leaveSubTab === 'approve'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-md'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/30'
                  }`}
                >
                  Approve Student Leaves
                </button>
                <button
                  onClick={() => setLeaveSubTab('apply')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
                    leaveSubTab === 'apply'
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-md'
                      : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/30'
                  }`}
                >
                  Apply for Leave
                </button>
              </div>
            </div>

            <div className="flex-grow overflow-y-auto">
              {leaveSubTab === 'approve' ? (
                <LeaveApprovalQueue isSubTab={true} />
              ) : (
                <LeaveRequests profile={profile} isSubTab={true} />
              )}
            </div>
          </div>
        )}
        {activeTab === 'Academic Q&A' && <TeacherInbox profile={profile} />}
        {activeTab === 'Academic Calendar' && <AcademicCalendar userRole={profile?.role} />}
        {activeTab === 'Profile' && <Profile />}
      </main>
      
      <SupportCenter isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} role="teacher" />
    </div>
  );
}
