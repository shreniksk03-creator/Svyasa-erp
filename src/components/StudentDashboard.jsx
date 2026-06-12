import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Profile from './Profile';
import SupportCenter from './SupportCenter';
import StudentHostel from './StudentHostel';
import MyAttendance from './MyAttendance';
import MyScores from './MyScores';
import StudentFinancials from './StudentFinancials';
import CampusGuidelines from './CampusGuidelines';
import AcademicChat from './AcademicChat';
import HallTicket from './HallTicket';
import AcademicCalendar from './AcademicCalendar';
import {
  LayoutDashboard,
  Calendar,
  User,
  HelpCircle,
  Search,
  Bell,
  Settings,
  LogOut,
  Moon,
  Sun,
  Clock,
  BookOpen,
  Award,
  CheckCircle,
  AlertCircle,
  Building,
  FileText,
  CreditCard,
  MessageSquare,
  Ticket,
  X
} from 'lucide-react';


const MOCK_ANNOUNCEMENTS = [
  { id: 1, title: 'End Semester Exam Schedule Released', message: 'The official end semester exam schedule for B.Tech Semester 2 has been released. Exams will begin on June 15, 2026.', profiles: { full_name: 'Dr. Srinivasan (Dean)' }, created_at: '2026-06-10T10:00:00.000Z' },
  { id: 2, title: 'Continuous Internal Assessment (CIA-2) Marks Uploaded', message: 'CIA-2 marks for Building LLM Applications have been uploaded to the portal. Please verify and submit disputes if any by June 12.', profiles: { full_name: 'Prof. Ramesh Kumar' }, created_at: '2026-06-08T14:30:00.000Z' },
  { id: 3, title: 'Guest Lecture on Generative AI Applications', message: 'All 2nd Semester CSE students are requested to attend the guest lecture on LLMs at Seminar Hall A at 2:00 PM.', profiles: { full_name: 'Dr. Anand Sharma' }, created_at: '2026-06-05T09:00:00.000Z' },
  { id: 4, title: 'Yoga & Wellness Session for Exams Prep', message: 'Join the daily yoga and meditation session in the main hall to destress for the upcoming end semester examinations.', profiles: { full_name: 'Prof. Raghuram G.' }, created_at: '2026-06-03T07:30:00.000Z' },
  { id: 5, title: 'Hostel Wi-Fi Upgrades Scheduled', message: 'The IT desk will be upgrading the routers in block B Girls Hostel. Minor downtime is expected on Thursday between 2:00 PM and 4:00 PM.', profiles: { full_name: 'IT Admin Desk' }, created_at: '2026-06-01T11:00:00.000Z' }
];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [unreadQaCount, setUnreadQaCount] = useState(0);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('*, profiles:teacher_id(full_name)')
          .order('created_at', { ascending: false })
          .limit(5);

        if (error) throw error;
        if (data && data.length > 0) {
          setAnnouncements(data);
        } else {
          setAnnouncements(MOCK_ANNOUNCEMENTS);
        }
      } catch (err) {
        console.warn("Error fetching announcements, using fallback:", err);
        setAnnouncements(MOCK_ANNOUNCEMENTS);
      }
    };
    fetchAnnouncements();
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [timetableMode, setTimetableMode] = useState('daily'); // 'daily' or 'semester'
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(20); // Wednesday, May 20, 2026 is today
  const [searchQuery, setSearchQuery] = useState('');
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState('Semester 2');
  const [disputedAbsences, setDisputedAbsences] = useState({});
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const notifRef = useRef(null);
  const settingsRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
          setProfile(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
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
          .eq('student_id', profile.id)
          .eq('is_read', false)
          .not('answer_text', 'is', null);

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

  useEffect(() => {
    // Trigger animation for progress bars
    const timer = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Error during student logout:", err);
    }
    setProfile(null);
    setScoresData([]);
    setSearchQuery('');
    setActiveTab('Dashboard');
    navigate('/');
  };

  const studentName = profile?.full_name || profile?.first_name || '';

  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 1).toUpperCase();
    return parts.map(p => p[0]).join('').toUpperCase();
  };
  const avatarInitials = profile?.full_name ? getInitials(profile.full_name) : (profile?.first_name ? getInitials(profile.first_name) : 'SSK');

  const hour = new Date().getHours();
  let greeting = 'Good Evening';
  if (hour < 12) greeting = 'Good Morning';
  else if (hour < 17) greeting = 'Good Afternoon';

  // Mock Data
  const attendancePercentage = 86;
  const isAttendanceGood = attendancePercentage >= 75;

  const timetable = [
    { time: '09:00 AM', subject: 'Machine Learning', type: 'Lecture', room: 'Room 301' },
    { time: '10:00 AM', subject: 'Data Structures', type: 'Lab', room: 'Lab 4' },
    { time: '11:30 AM', subject: 'Cloud Computing', type: 'Lecture', room: 'Room 205' },
    { time: '02:00 PM', subject: 'Web Technologies', type: 'Project', room: 'Room 102' }
  ];

  const getClassesForDay = (dayNum) => {
    const weekday = (4 + dayNum) % 7;
    switch (weekday) {
      case 1: // Monday
        return [
          { time: '09:00 AM', subject: 'Machine Learning', type: 'Lecture', room: 'Room 301' },
          { time: '11:30 AM', subject: 'Cloud Computing', type: 'Lecture', room: 'Room 205' }
        ];
      case 2: // Tuesday
        return [
          { time: '10:00 AM', subject: 'Data Structures', type: 'Lab', room: 'Lab 4' },
          { time: '02:00 PM', subject: 'Web Technologies', type: 'Practical', room: 'Room 102' }
        ];
      case 3: // Wednesday
        return [
          { time: '09:00 AM', subject: 'Machine Learning', type: 'Lecture', room: 'Room 301' },
          { time: '11:30 AM', subject: 'Cloud Computing', type: 'Lecture', room: 'Room 205' }
        ];
      case 4: // Thursday
        return [
          { time: '10:00 AM', subject: 'Data Structures', type: 'Tutorial', room: 'Room 301' },
          { time: '02:00 PM', subject: 'Web Technologies', type: 'Practical', room: 'Room 102' }
        ];
      case 5: // Friday
        return [
          { time: '10:00 AM', subject: 'Data Structures', type: 'Lab', room: 'Lab 4' },
          { time: '02:00 PM', subject: 'Web Technologies', type: 'Lecture', room: 'Room 102' }
        ];
      default:
        return []; // Weekend
    }
  };



  const isClassActive = (timeStr) => {
    return timeStr === '02:00 PM';
  };

  const attendanceSubjects = [
    { name: 'Data Structures', code: 'CS301', attended: 28, total: 32 },
    { name: 'Machine Learning', code: 'CS302', attended: 22, total: 24 },
    { name: 'Cloud Computing', code: 'CS303', attended: 18, total: 25 },
    { name: 'Web Technologies', code: 'CS304', attended: 20, total: 22 },
    { name: 'Operating Systems', code: 'CS305', attended: 14, total: 22 }
  ];

  const recentAbsences = [
    { date: 'May 15, 2026', subject: 'Cloud Computing', time: '11:30 AM', status: '🔴 Absent' },
    { date: 'May 10, 2026', subject: 'Operating Systems', time: '09:00 AM', status: '🔴 Absent' },
    { date: 'May 02, 2026', subject: 'Data Structures', time: '10:00 AM', status: '🔴 Absent' }
  ];



  return (
    <div className="relative overflow-hidden bg-slate-50 dark:bg-gray-900 text-slate-900 dark:text-white font-body-base antialiased selection:bg-primary-container selection:text-on-primary-container h-screen flex overflow-hidden transition-colors">
      {/* SideNavBar */}
      <nav className="hidden md:flex flex-col gap-sm p-md fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-slate-200 dark:border-transparent shadow-none z-50">
        <div className="mb-lg px-md">
          <img src="/svyasa-logo.png" alt="S-VYASA Logo" className="h-12 w-auto object-contain mb-6" onError={(e) => { e.target.style.display = 'none'; document.getElementById('logo-fallback-text-student').style.display = 'block'; }} />
          <h2 id="logo-fallback-text-student" className="text-xl font-bold tracking-tight leading-tight hidden mb-4">S-VYASA Deemed to be University</h2>
          <p className="opacity-70 font-body-sm text-body-sm mt-1">Student Portal</p>
        </div>
        <div className="flex flex-col gap-2 flex-grow">
          <button onClick={() => setActiveTab('Dashboard')} className={activeTab === 'Dashboard' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button onClick={() => setActiveTab('My Attendance')} className={activeTab === 'My Attendance' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Calendar size={20} />
            <span>My Attendance</span>
          </button>
          <button onClick={() => setActiveTab('My Scores')} className={activeTab === 'My Scores' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Award size={20} />
            <span>My Scores</span>
          </button>
          <button onClick={() => setActiveTab('My Hostel')} className={activeTab === 'My Hostel' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Building size={20} />
            <span>My Hostel</span>
          </button>
          <button onClick={() => setActiveTab('My Fees')} className={activeTab === 'My Fees' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <CreditCard size={20} />
            <span>My Fees</span>
          </button>
          <button onClick={() => setActiveTab('Hall Ticket')} className={activeTab === 'Hall Ticket' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <Ticket size={20} />
            <span>Hall Ticket</span>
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
            <Calendar size={20} />
            <span>Academic Calendar</span>
          </button>
          <button onClick={() => setActiveTab('Campus Guidelines')} className={activeTab === 'Campus Guidelines' ? "flex items-center gap-md mx-3 bg-blue-50 text-blue-600 border-r-4 border-blue-600 rounded-lg px-md py-sm transition-colors duration-200 font-body-sm text-body-sm font-bold" : "flex items-center gap-md mx-3 text-slate-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-slate-100 px-md py-sm hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors duration-200 rounded-lg font-body-sm text-body-sm"}>
            <BookOpen size={20} />
            <span>Campus Guidelines</span>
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
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-transparent border border-red-300 dark:border-red-800/50 text-rose-600 dark:text-rose-400 font-body-sm text-body-sm font-semibold py-2 px-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors focus:ring-2 focus:ring-red-500/50 focus:outline-none">
            <LogOut size={18} className="text-rose-600 dark:text-rose-400" />
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 md:ml-64 h-screen relative pt-20">
        {/* TopAppBar */}
        <header className="flex justify-between items-center px-lg h-16 fixed top-0 right-0 left-0 md:left-64 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-transparent shadow-none z-40">
          <div className="flex items-center flex-1 max-w-md">
            <div className="relative w-full group focus-within:ring-2 focus-within:ring-primary/30 rounded-lg">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-70 group-focus-within:text-primary transition-colors" size={20} />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg pl-10 pr-4 py-2 font-body-sm text-body-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:border-primary focus:ring-0 transition-all" placeholder="Search events, scores... (Cmd+K)" type="text" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative focus:outline-none">
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <div className="relative" ref={notifRef}>
                <button onClick={() => { setIsNotifOpen(!isNotifOpen); setIsSettingsOpen(false); }} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative focus:outline-none">
                  <Bell size={20} />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
                </button>
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-slate-200 dark:border-transparent overflow-hidden z-50 animate-fade-in-up">
                    <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-transparent bg-slate-50 dark:bg-gray-800/50">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">Recent Alerts</h3>
                      <button className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline focus:outline-none">Mark all read</button>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-700/50 max-h-[300px] overflow-y-auto">
                      <div className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer flex gap-3">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-emerald-500 rounded-full shrink-0 shadow-sm"></div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">New Score: Data Structures CIA-1</p>
                          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">1 hr ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="relative" ref={settingsRef}>
                <button onClick={() => { setIsSettingsOpen(!isSettingsOpen); setIsNotifOpen(false); }} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none">
                  <Settings size={20} />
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
            <button onClick={() => setActiveTab('Profile')} className="h-9 w-9 rounded-full bg-blue-600 text-white dark:bg-primary/10 flex items-center justify-center border-2 border-transparent hover:border-blue-700 dark:hover:border-primary/50 transition-all font-bold tracking-wide text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:shadow-md shrink-0">
              {avatarInitials}
            </button>
          </div>
        </header>

        {activeTab === 'Dashboard' && (
          <div className="flex-1 overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight dark:text-white">{greeting}, <span className="font-semibold text-slate-900 dark:text-slate-200">{studentName}</span></h2>
              <p className="text-slate-600 dark:text-gray-400 mt-1 font-medium">B.Tech CSE (AI/ML) • 2nd Semester</p>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Overall Attendance</h3>
                  <div className={`p-2 rounded-lg ${isAttendanceGood ? 'bg-blue-100 text-emerald-600 dark:bg-green-900/30 dark:text-emerald-400' : 'bg-red-100 text-rose-600 dark:bg-red-900/30 dark:text-rose-400'}`}>
                    {isAttendanceGood ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                  </div>
                </div>
                <div>
                  <div className={`text-4xl font-black tracking-tight ${isAttendanceGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {attendancePercentage}%
                  </div>
                  <p className="text-sm font-medium text-slate-500 dark:text-gray-400 mt-1">Across all registered subjects</p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Next Class</h3>
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <Clock size={20} />
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-white">Data Structures</div>
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">Today at 10:00 AM • Lab 4</p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Announcements</h3>
                  <div className="p-2 rounded-lg bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                    <Bell size={20} />
                  </div>
                </div>
                <div className="space-y-3 mt-1">
                  <div className="text-sm font-medium text-slate-700 dark:text-gray-305 line-clamp-2">
                    <span className="mr-1.5">🚨</span> Last day to pay Semester 2 examination fees.
                  </div>
                  <div className="text-sm font-medium text-slate-700 dark:text-gray-305 line-clamp-2">
                    <span className="mr-1.5">🤖</span> Generative AI Club Elections: Voting opens tomorrow at 10 AM.
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Timetable */}
              <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">
                    {timetableMode === 'daily' ? 'My Timetable (Today)' : 'Semester Calendar (May 2026)'}
                  </h3>
                  <button 
                    onClick={() => setTimetableMode(timetableMode === 'daily' ? 'semester' : 'daily')}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {timetableMode === 'daily' ? 'Switch to Calendar' : 'Switch to Daily View'}
                  </button>
                </div>

                {timetableMode === 'daily' ? (
                  <div className="relative">
                    <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700"></div>
                    <div className="space-y-6">
                      {timetable.map((session, idx) => (
                        <div key={idx} className="relative flex gap-6 items-start">
                          <div className="w-12 pt-1 text-xs font-bold text-slate-500 dark:text-gray-400 text-right shrink-0">{session.time}</div>
                          <div className="relative z-10 w-3 h-3 rounded-full bg-blue-600 dark:bg-brand-orange border-4 border-white dark:border-gray-900 shrink-0 mt-1.5 -ml-1.5"></div>
                          <div className={`flex-1 bg-slate-50 dark:bg-gray-900/50 rounded-xl p-4 border transition-colors cursor-pointer ${isClassActive(session.time) ? 'border-l-4 border-blue-600 dark:border-brand-orange bg-blue-50/50 dark:bg-brand-orange/10 border-y-slate-200 border-r-slate-200 dark:border-y-gray-800 dark:border-r-gray-800' : 'border-slate-200 dark:border-transparent hover:border-blue-700/50 dark:hover:border-gray-700'}`}>
                            <div className="flex items-center justify-between">
                              <h4 className={`font-bold ${isClassActive(session.time) ? 'text-blue-600 dark:text-brand-orange' : 'text-slate-900 dark:text-white'}`}>{session.subject}</h4>
                              {isClassActive(session.time) && (
                                <span className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-brand-orange">
                                  <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-brand-orange animate-pulse"></span>
                                  Live
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-2 text-sm text-slate-600 dark:text-gray-400">
                              <span className="px-2 py-1 bg-slate-200 dark:bg-gray-800 rounded text-xs font-semibold">{session.type}</span>
                              <span>{session.room}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Weekdays */}
                    <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] uppercase text-slate-400 dark:text-gray-500">
                      <div>Sun</div>
                      <div>Mon</div>
                      <div>Tue</div>
                      <div>Wed</div>
                      <div>Thu</div>
                      <div>Fri</div>
                      <div>Sat</div>
                    </div>

                    {/* Cells */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {/* Previous month empty days (May 1, 2026 is a Friday, so 5 empty slots: Sun-Thu) */}
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="aspect-square bg-slate-100/30 dark:bg-gray-800/10 rounded-lg"></div>
                      ))}

                      {/* May active days */}
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                        const dayClasses = getClassesForDay(day);
                        const isToday = day === 20;
                        const isSelected = day === selectedCalendarDay;

                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => { setSelectedCalendarDay(day); setIsCalendarModalOpen(true); }}
                            className={`aspect-square rounded-xl p-1.5 flex flex-col justify-between items-center transition-all relative border cursor-pointer ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                                : 'bg-slate-50 dark:bg-gray-900/40 border-slate-100 dark:border-transparent hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <span className={`text-xs font-black ${isSelected ? 'text-white' : isToday ? 'text-blue-600 dark:text-blue-400 font-black' : 'text-slate-900 dark:text-slate-200'}`}>
                              {day}
                            </span>

                            {/* Badges for L-T-P classes */}
                            <div className="flex gap-0.5 justify-center items-center h-1.5">
                              {dayClasses.map((cls, idx) => (
                                <span 
                                  key={idx} 
                                  className={`w-1 h-1 rounded-full ${
                                    isSelected 
                                      ? 'bg-white' 
                                      : cls.type === 'Lecture' 
                                        ? 'bg-blue-500' 
                                        : cls.type === 'Lab' 
                                          ? 'bg-emerald-500' 
                                          : 'bg-amber-500'
                                  }`}
                                  title={`${cls.subject} (${cls.type})`}
                                ></span>
                              ))}
                            </div>

                            {/* Today dot indicator */}
                            {isToday && (
                              <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-white dark:border-gray-800 ${isSelected ? 'bg-white' : 'bg-blue-500 animate-ping'}`}></span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Official Announcements Feed */}
              <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col h-[420px]">
                <div className="flex items-center justify-between mb-6 shrink-0">
                  <h3 className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    Official Announcements
                  </h3>
                  <span className="text-xs font-semibold text-slate-400 dark:text-gray-500">Latest Updates</span>
                </div>
                <div className="space-y-4 overflow-y-auto flex-grow pr-1.5 custom-scrollbar">
                  {announcements.length === 0 ? (
                    <div className="h-full flex flex-col justify-center items-center text-center p-6 text-slate-450 dark:text-gray-500">
                      <p className="font-semibold text-sm">No announcements posted yet.</p>
                      <p className="text-xs mt-1">Check back later for campus notices.</p>
                    </div>
                  ) : (
                    announcements.map((ann, idx) => {
                      const date = new Date(ann.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      });
                      const teacherName = ann.profiles?.full_name || 'Campus Administrator';
                      return (
                        <div key={ann.id || idx} className="bg-slate-50 dark:bg-gray-900/50 rounded-xl p-4 border border-slate-200 dark:border-transparent flex flex-col gap-2 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors shadow-sm relative overflow-hidden group">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{ann.title}</h4>
                            <span className="text-[10px] text-slate-450 dark:text-slate-500 font-bold whitespace-nowrap bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent px-2 py-0.5 rounded-full">{date}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-gray-355 leading-relaxed font-medium line-clamp-2">{ann.message}</p>
                          <div className="flex items-center gap-1.5 mt-1 border-t border-slate-100 dark:border-gray-800 pt-2 text-[10px] text-slate-400 font-bold dark:text-slate-500">
                            <span>Posted by:</span>
                            <span className="text-slate-700 dark:text-slate-355">{teacherName}</span>
                            {ann.file_url && (
                              <>
                                <span className="text-slate-355 dark:text-slate-700">•</span>
                                <a href={ann.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5">
                                  Attachment
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'My Attendance' && <MyAttendance profile={profile} />}
        {activeTab === 'My Scores' && <MyScores profile={profile} />}
        {activeTab === 'My Hostel' && <StudentHostel />}
        {activeTab === 'My Fees' && <StudentFinancials profile={profile} />}
        {activeTab === 'Hall Ticket' && <HallTicket profile={profile} setActiveTab={setActiveTab} />}
        {activeTab === 'Academic Q&A' && <AcademicChat profile={profile} />}
        {activeTab === 'Academic Calendar' && <AcademicCalendar userRole={profile?.role} />}
        {activeTab === 'Campus Guidelines' && <CampusGuidelines setActiveTab={setActiveTab} setIsSupportOpen={setIsSupportOpen} />}
        {activeTab === 'Profile' && <Profile />}
      </main>

      <SupportCenter isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />

      {/* Calendar Overlay Modal */}
      {isCalendarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in p-4">
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in-up">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <span className="text-base font-bold text-slate-850 dark:text-slate-200">
                  Schedule for May {selectedCalendarDay}, 2026
                </span>
              </div>
              <button 
                onClick={() => setIsCalendarModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors focus:outline-none"
              >
                <X size={20} />
              </button>
            </div>

            {getClassesForDay(selectedCalendarDay).length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-gray-400 py-6 text-center font-medium">
                No classes scheduled. Rest day! 🧘‍♂️
              </p>
            ) : (
              <div className="space-y-3">
                {getClassesForDay(selectedCalendarDay).map((cls, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-gray-900 p-4 rounded-xl border border-slate-100 dark:border-slate-700/60 transition-colors">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-none mb-1.5">{cls.subject}</h4>
                      <div className="flex gap-2 items-center">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-black text-white ${
                          cls.type === 'Lecture' 
                            ? 'bg-blue-600' 
                            : cls.type === 'Lab' 
                              ? 'bg-emerald-600' 
                              : 'bg-amber-600'
                        }`}>
                          {cls.type}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-gray-400 font-bold">{cls.room}</span>
                      </div>
                    </div>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-355 font-mono">{cls.time}</span>
                  </div>
                ))}
              </div>
            )}
            
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsCalendarModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-750 dark:text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in-up font-medium">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
