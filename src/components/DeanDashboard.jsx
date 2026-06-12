import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { 
  Shield, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  MessageSquare, 
  User, 
  Search, 
  SlidersHorizontal,
  ChevronRight,
  LogOut,
  Moon,
  Sun,
  RefreshCw,
  Send,
  Building,
  Activity,
  Layers,
  ArrowUpRight,
  Bookmark,
  Upload,
  TrendingDown,
  LayoutDashboard,
  Ticket,
  Settings,
  X,
  FileText,
  Menu
} from 'lucide-react';
import toast from 'react-hot-toast';

const SEED_TICKETS = [
  {
    id: 'tkt-1',
    user_id: 'usr-101',
    student_name: 'Aditya Rao',
    student_roll: 'SVY-2026-CSE-912',
    subject: 'Late return fine dispute',
    description: 'I returned the Machine Learning textbook on Friday morning, but the library automated logger marked it as returned on Monday. Please waive the ₹200 late fee.',
    department_target: 'library',
    department: 'Library',
    urgency: 'medium',
    status: 'Open',
    created_at: '2026-05-18T10:30:00Z',
    comments: []
  },
  {
    id: 'tkt-2',
    user_id: 'usr-102',
    student_name: 'Nisha Hegde',
    student_roll: 'SVY-2026-ECE-104',
    subject: 'Wi-Fi connection error in Hostel Room 302',
    description: 'The campus secure Wi-Fi router in the Girls Hostel, 3rd Floor, is continuously blinking orange. Unable to connect my laptop for coding labs.',
    department_target: 'it',
    department: 'IT Department',
    urgency: 'critical',
    status: 'In Progress',
    created_at: '2026-05-19T08:15:00Z',
    comments: [{ author: 'IT Support', text: 'Checked router loggers, deploying network engineer to reset access point on 3rd Floor.', timestamp: '2026-05-19T14:00:00Z' }]
  },
  {
    id: 'tkt-3',
    user_id: 'usr-103',
    student_name: 'Rohit Sharma',
    student_roll: 'SVY-2026-ME-402',
    subject: 'Double transaction debit on Semester Exam registration',
    description: 'While paying the ₹1,500 Exam fee, my session timed out. The amount was debited twice from my UPI bank account. Please process a refund.',
    department_target: 'accounts',
    department: 'Accounts',
    urgency: 'high',
    status: 'Open',
    created_at: '2026-05-20T11:45:00Z',
    comments: []
  },
  {
    id: 'tkt-4',
    user_id: 'usr-104',
    student_name: 'Shrenik S',
    student_roll: 'SVY-2026-BTECH-902',
    subject: 'Marksheet attendance mismatch on ERP dashboard',
    description: 'My Data Structures attendance shows 74% in the portal, but my manual logs show 86%. My attendance disputes have already been approved by Prof. Ramesh.',
    department_target: 'erp',
    department: 'ERP Team',
    urgency: 'medium',
    status: 'Resolved',
    created_at: '2026-05-15T09:00:00Z',
    comments: [{ author: 'ERP Team', text: 'Synced attendance cache with Professor records. Portal updated.', timestamp: '2026-05-16T11:00:00Z' }]
  },
  {
    id: 'tkt-5',
    user_id: 'usr-105',
    student_name: 'Pooja Nair',
    student_roll: 'SVY-2026-BBA-054',
    subject: 'Dean tuition scholarship verification',
    description: 'Applying for national merit-cum-means scholarship. Requesting verification signature and college seal from Dean/Management.',
    department_target: 'dean',
    department: 'Management/Dean',
    urgency: 'low',
    status: 'Open',
    created_at: '2026-05-20T16:00:00Z',
    comments: []
  }
];

export default function DeanDashboard() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  const [approvals, setApprovals] = useState([
    { id: 'appr-1', title: 'Curriculum Syllabus Update - B.Tech CSE', type: 'Academic', details: 'Proposed revisions to CSE 5th sem syllabus incorporating Generative AI.', submitted_by: 'Dr. Anand Sharma', date: '2026-06-10', status: 'Pending' },
    { id: 'appr-2', title: 'Disciplinary Action Review - Hostel Block B', type: 'Discipline', details: 'Review of curfew violation incident report from security wardens.', submitted_by: 'Prof. Venkat Raman', date: '2026-06-09', status: 'Pending' },
    { id: 'appr-3', title: 'Approve University Budget Allocation Q3', type: 'Financial', details: 'Fund allocation request for new research equipment in Bio-design lab.', submitted_by: 'Dr. Meera Nair', date: '2026-06-08', status: 'Pending' }
  ]);

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const { data, error } = await supabase
          .from('approvals')
          .select('*')
          .order('date', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) {
          setApprovals(data);
        }
      } catch (err) {
        console.warn('Failed to fetch approvals from Supabase, using mock data:', err.message);
      }
    };
    fetchApprovals();
  }, []);

  const [activeTab, setActiveTab] = useState('Overview');
  const [isFacultyLeaveModalOpen, setIsFacultyLeaveModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isRankingModalOpen, setIsRankingModalOpen] = useState(false);
  const [rankingStudents] = useState([
    { name: 'Aditya Rao', branch: 'Computer Science', percentage: 94 },
    { name: 'Nisha Hegde', branch: 'Electronics & Communication', percentage: 88 },
    { name: 'Rohit Sharma', branch: 'Mechanical Engineering', percentage: 76 },
    { name: 'Pooja Nair', branch: 'Business Administration', percentage: 82 },
    { name: 'Siddharth Sen', branch: 'Yoga Therapy', percentage: 91 },
    { name: 'Karan Malhotra', branch: 'Information Technology', percentage: 68 }
  ]);
  const [absentFaculty] = useState([
    { name: 'Dr. Anand Sharma', department: 'Yoga Therapy', leaveType: 'Medical', reason: 'Recovering from minor knee surgery', substitute: 'Prof. Raghuram G.' },
    { name: 'Dr. Sarah Jenkins', department: 'Life Sciences', leaveType: 'Casual', reason: 'Attending National Bio-design Summit', substitute: 'Dr. Rajesh K.' },
    { name: 'Prof. Venkat Raman', department: 'Computer Science', leaveType: 'On Duty (OD)', reason: 'Syllabus audit at sister campus', substitute: 'Prof. Geetha M.' },
    { name: 'Dr. Meera Nair', department: 'Humanities', leaveType: 'Casual', reason: 'Family medical emergency', substitute: 'Self-study session assigned' }
  ]);

  const handleApprove = async (id, title) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Approved' } : a));

    try {
      const { error } = await supabase
        .from('approvals')
        .update({ status: 'Approved' })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Approved: ${title}`);
    } catch (err) {
      console.error('Error updating approval status in Supabase:', err);
      if (err?.message?.includes('fetch failed') || err?.details?.includes('getaddrinfo ENOTFOUND')) {
        toast.success(`Approved: ${title} (Mock Fallback mode)`);
      } else {
        toast.error(err.message || 'Failed to update approval status.');
      }
    }
  };

  const handleReview = (id, title) => {
    toast.success(`Reviewing details for: ${title}`);
  };
  
  // Filtering & searching states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  
  // Executive action states
  const [newNote, setNewNote] = useState('');
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);
  const [isUploadingCalendar, setIsUploadingCalendar] = useState(false);

  const handleCalendarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingCalendar(true);
    toast.loading("Uploading and parsing administrative calendar...", { id: "dean-calendar-upload" });

    setTimeout(() => {
      const DEFAULT_EVENTS = [
        { id: 1, title: "S-VYASA Yoga Fest & International Summit", date: "2026-05-25", type: "Cultural & Academic Event", desc: "Annual summit demonstrating therapeutic applications of yoga, featuring global experts.", time: "09:00 AM - 05:00 PM", venue: "Prashanti Kutiram Campus", badge: "Cultural", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50" },
        { id: 2, title: "Declaration of Sudden Holiday (Academic Break)", date: "2026-05-26", type: "Academic Holiday", desc: "Mid-term recess day announced by the Dean office.", time: "Full Day", venue: "All Departments", badge: "Holiday", color: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border-slate-350 dark:border-slate-850" },
        { id: 3, title: "Continuous Internal Assessment (CIA-2) Review", date: "2026-06-03", type: "Academic Assessment", desc: "Review session and final marks lock-in for theory courses.", time: "10:30 AM - 01:30 PM", venue: "Academic Block Annex", badge: "Assessment", color: "bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900 border-transparent" },
        { id: 4, title: "Final Semester Examination Commencement", date: "2026-06-15", type: "Official Exams", desc: "Theory paper exams for second semester students (B.Tech, M.Sc, Yoga Therapy).", time: "09:30 AM onwards", venue: "Examination Halls A & B", badge: "Official Exams", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50" }
      ];

      const currentRaw = localStorage.getItem('modern_erp_academic_calendar');
      const currentEvents = currentRaw ? JSON.parse(currentRaw) : DEFAULT_EVENTS;

      const newEvent = {
        id: currentEvents.length + 1,
        title: "Administrative Orientation & Syllabus Audit",
        date: "2026-06-22",
        type: "Administrative Review",
        desc: "Compulsory staff meeting to review lesson plan completion rates and assessment sheets.",
        time: "02:00 PM - 04:30 PM",
        venue: "Senate Hall",
        badge: "Administrative",
        color: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border-slate-350 dark:border-slate-850"
      };

      const updatedEvents = [...currentEvents, newEvent].sort((a, b) => new Date(a.date) - new Date(b.date));
      localStorage.setItem('modern_erp_academic_calendar', JSON.stringify(updatedEvents));
      setIsUploadingCalendar(false);
      toast.success("✅ Campus Academic Calendar uploaded and synchronized successfully!", { id: "dean-calendar-upload" });
    }, 1500);
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      // First seed localStorage with default list if empty
      const localSaved = localStorage.getItem('modern_erp_support_tickets');
      if (!localSaved) {
        localStorage.setItem('modern_erp_support_tickets', JSON.stringify(SEED_TICKETS));
      }
      
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
        
        // Merge online records with offline comments/modifications to ensure seamless sync fallback
        const merged = data.map(dbTkt => {
          const matchedLocal = localTickets.find(l => l.id === dbTkt.id || l.subject === dbTkt.subject);
          return {
            ...dbTkt,
            comments: matchedLocal?.comments || dbTkt.comments || [],
            student_name: dbTkt.student_name || matchedLocal?.student_name || 'Active Student',
            student_roll: dbTkt.student_roll || matchedLocal?.student_roll || 'SVY-2026-BTECH-902'
          };
        });
        setTickets(merged);
      } else {
        const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
        setTickets(localTickets);
      }
    } catch (err) {
      console.warn("Failed to fetch Supabase tickets, falling back to cached local storage:", err);
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      setTickets(localTickets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error(err);
    }
    toast.success("Logged out successfully");
    navigate('/');
  };

  // 1. Dean Intervention: Escalate Urgency
  const handleUpdateUrgency = async (ticketId, nextUrgency) => {
    setIsUpdatingTicket(true);
    try {
      // Update local storage first
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === ticketId ? { ...t, urgency: nextUrgency } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      // Update state
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, urgency: nextUrgency } : t));
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(prev => ({ ...prev, urgency: nextUrgency }));
      }

      // Sync Supabase online
      const { error } = await supabase
        .from('support_tickets')
        .update({ urgency: nextUrgency })
        .eq('id', ticketId);

      if (error) throw error;
      toast.success(`Urgency escalated to ${nextUrgency.toUpperCase()}`);
    } catch (err) {
      console.warn("Supabase urgency update offline, cached locally:", err.message);
      toast.success(`Urgency updated to ${nextUrgency} (Offline Sync)`);
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  // 2. Dean Intervention: Update Status
  const handleUpdateStatus = async (ticketId, nextStatus) => {
    setIsUpdatingTicket(true);
    try {
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t));
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(prev => ({ ...prev, status: nextStatus }));
      }

      const { error } = await supabase
        .from('support_tickets')
        .update({ status: nextStatus })
        .eq('id', ticketId);

      if (error) throw error;
      toast.success(`Status updated to ${nextStatus}`);
    } catch (err) {
      console.warn("Supabase status update offline, cached locally:", err.message);
      toast.success(`Status updated to ${nextStatus} (Offline Sync)`);
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  // 3. Dean Intervention: Re-route Department
  const handleRerouteTicket = async (ticketId, nextDeptName) => {
    setIsUpdatingTicket(true);
    const targetMap = {
      'IT Department': 'it',
      'Library': 'library',
      'Accounts': 'accounts',
      'ERP Team': 'erp',
      'Management/Dean': 'dean'
    };
    const nextTarget = targetMap[nextDeptName] || 'it';

    try {
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === ticketId ? { ...t, department: nextDeptName, department_target: nextTarget } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, department: nextDeptName, department_target: nextTarget } : t));
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(prev => ({ ...prev, department: nextDeptName, department_target: nextTarget }));
      }

      const { error } = await supabase
        .from('support_tickets')
        .update({ department: nextDeptName, department_target: nextTarget })
        .eq('id', ticketId);

      if (error) throw error;
      toast.success(`Ticket successfully re-routed to ${nextDeptName}`);
    } catch (err) {
      console.warn("Supabase re-route offline, cached locally:", err.message);
      toast.success(`Ticket re-routed to ${nextDeptName} (Offline Sync)`);
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  // 4. Dean Intervention: Log Executive Directives / Commentary
  const handleAddExecutiveNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedTicket) return;

    setIsUpdatingTicket(true);
    const textSnippet = newNote.trim();
    const commentObj = {
      author: 'DEAN Executive Office',
      text: textSnippet,
      timestamp: new Date().toISOString()
    };

    try {
      const updatedComments = [...(selectedTicket.comments || []), commentObj];
      
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === selectedTicket.id ? { ...t, comments: updatedComments } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, comments: updatedComments } : t));
      setSelectedTicket(prev => ({ ...prev, comments: updatedComments }));
      setNewNote('');

      const { error } = await supabase
        .from('support_tickets')
        .update({ comments: updatedComments })
        .eq('id', selectedTicket.id);

      if (error) throw error;
      toast.success("Executive directive logged & dispatched");
    } catch (err) {
      console.warn("Supabase executive note sync pending, saved offline:", err.message);
      toast.success("Executive note logged (Offline Sync)");
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  // Filtering calculations
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = 
      ticket.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.student_roll?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    const matchesUrgency = urgencyFilter === 'All' || ticket.urgency === urgencyFilter;
    const matchesDept = departmentFilter === 'All' || ticket.department_target === departmentFilter;
    
    return matchesSearch && matchesStatus && matchesUrgency && matchesDept;
  });

  // Global Analytics computations
  const totalCount = tickets.length;
  const openCount = tickets.filter(t => t.status === 'Open').length;
  const inProgressCount = tickets.filter(t => t.status === 'In Progress').length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved').length;
  const criticalCount = tickets.filter(t => t.urgency === 'critical').length;
  
  const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  // Department workloads mapping
  const itCount = tickets.filter(t => t.department_target === 'it').length;
  const libraryCount = tickets.filter(t => t.department_target === 'library').length;
  const accountsCount = tickets.filter(t => t.department_target === 'accounts').length;
  const erpCount = tickets.filter(t => t.department_target === 'erp').length;
  const deanCount = tickets.filter(t => t.department_target === 'dean').length;

  const maxDeptLoad = Math.max(itCount, libraryCount, accountsCount, erpCount, deanCount, 1);

  // SVG circular Ring config
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (resolutionRate / 100) * circumference;

  const sortedStudents = [...rankingStudents].sort((a, b) => b.percentage - a.percentage);

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 flex font-sans">
      
      {/* Left Sidebar Navigation - Desktop */}
      <nav className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-sm z-50 p-6 justify-between">
        <div className="space-y-8 flex-grow">
          {/* Logo / Branding */}
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Shield size={20} />
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-slate-100 leading-tight">S-VYASA</h1>
              <p className="text-[9px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 dark:bg-indigo-400 animate-pulse"></span>
                Dean Office
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1.5">
            {[
              { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'Academic Health', label: 'Academic Health', icon: Activity },
              { id: 'Support Tickets', label: 'Support Tickets', icon: Ticket },
              { id: 'Approvals', label: 'Approvals', icon: CheckCircle },
              { id: 'Campus Settings', label: 'Campus Settings', icon: Settings },
              { id: 'Profile', label: 'Profile', icon: User },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-xs cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border-r-4 border-indigo-600 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold'
                  }`}
                >
                  <TabIcon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Area - Logout */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-rose-600/10 hover:bg-rose-650 hover:text-white text-rose-500 transition-all text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer border border-rose-550/15"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar Overlay & Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsMobileSidebarOpen(false)}
          ></div>
          
          {/* Drawer Panel */}
          <div className="relative w-64 max-w-xs bg-white dark:bg-slate-900 shadow-2xl h-full flex flex-col p-6 border-r border-slate-200 dark:border-slate-800 animate-in slide-in-from-left duration-250">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                  <Shield size={20} />
                </div>
                <div>
                  <h1 className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-slate-100 leading-tight">S-VYASA</h1>
                  <p className="text-[9px] font-bold text-indigo-605 dark:text-indigo-400 uppercase tracking-widest mt-0.5">Dean Office</p>
                </div>
              </div>
              <button 
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-655 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            {/* Links */}
            <div className="space-y-1.5 flex-grow">
              {[
                { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'Academic Health', label: 'Academic Health', icon: Activity },
                { id: 'Support Tickets', label: 'Support Tickets', icon: Ticket },
                { id: 'Approvals', label: 'Approvals', icon: CheckCircle },
                { id: 'Campus Settings', label: 'Campus Settings', icon: Settings },
                { id: 'Profile', label: 'Profile', icon: User },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-xs cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-r-4 border-indigo-600 font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-indigo-650 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 font-semibold'
                    }`}
                  >
                    <TabIcon size={16} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Logout */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => {
                  setIsMobileSidebarOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white transition-all text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer border border-rose-550/15"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Panel Content Wrapper */}
      <div className="flex-1 lg:ml-64 min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        
        {/* Top Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40 text-slate-800 dark:text-slate-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-105 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-slate-700"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-slate-100">{activeTab}</h1>
              <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 dark:bg-indigo-400 animate-pulse"></span>
                Global Campus Oversight
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-200 dark:border-slate-700"
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">Dean Executive Office</span>
              <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">Administrative Superuser</span>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white transition-all text-sm font-bold flex items-center gap-2 cursor-pointer border border-rose-550/15"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Content Tabs renderers */}
        <main className="flex-1 max-w-[1440px] w-full px-6 py-8 space-y-8">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-200">
              
              {/* Executive Overview Analytics */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <h2 className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 uppercase mb-1 flex items-center gap-2">
                    <Activity className="text-indigo-500" size={16} />
                    Global Metric Overview
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">Real-time status summaries of all support requests raised across departments.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-slate-950/45 p-4 rounded-xl border border-slate-150 dark:border-slate-850 flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tickets</span>
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">{loading ? '...' : totalCount}</span>
                  </div>
                  <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-xl border border-rose-100/30 dark:border-slate-850 flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-rose-600 dark:text-rose-455 uppercase tracking-wider">Critical Urgency</span>
                    <span className="text-2xl font-black text-rose-600 dark:text-rose-455 mt-1">{loading ? '...' : criticalCount}</span>
                  </div>
                  <div className="bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-100/30 dark:border-slate-850 flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-405 uppercase tracking-wider">Active Open</span>
                    <span className="text-2xl font-black text-blue-600 dark:text-blue-405 mt-1">{loading ? '...' : openCount}</span>
                  </div>
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-4 rounded-xl border border-emerald-100/30 dark:border-slate-850 flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-455 uppercase tracking-wider">Resolved</span>
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-455 mt-1">{loading ? '...' : resolvedCount}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="bg-indigo-50/50 dark:bg-indigo-950/25 border border-indigo-100/40 dark:border-indigo-900/20 rounded-xl p-3.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-indigo-700 dark:text-indigo-300">Staff Action Required</span>
                    <span className="bg-indigo-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                      {openCount + inProgressCount} Pending
                    </span>
                  </div>
                </div>
              </div>

              {/* SVG Resolution Rate Chart */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 flex flex-col justify-between space-y-6">
                <div>
                  <h2 className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 uppercase mb-1 flex items-center gap-2">
                    <CheckCircle className="text-emerald-500" size={16} />
                    Resolution Progress
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">Visual ratio of processed issues versus pending campus queries.</p>
                </div>

                <div className="flex justify-center items-center relative py-2">
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle 
                      cx="72" 
                      cy="72" 
                      r={radius} 
                      className="stroke-slate-100 dark:stroke-slate-950 fill-none" 
                      strokeWidth="12"
                    />
                    <circle 
                      cx="72" 
                      cy="72" 
                      r={radius} 
                      className="stroke-emerald-500 dark:stroke-emerald-400 fill-none transition-all duration-1000 ease-out" 
                      strokeWidth="12"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      style={{ filter: 'drop-shadow(0px 2px 4px rgba(16, 185, 129, 0.2))' }}
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black text-slate-800 dark:text-slate-100">{loading ? '...' : `${resolutionRate}%`}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Waived & Closed</span>
                  </div>
                </div>

                <div className="flex items-center justify-around text-xs font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>{resolvedCount} Resolved</span>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                    <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                    <span>{openCount + inProgressCount} Active</span>
                  </div>
                </div>
              </div>

              {/* SVG/CSS Department Load Graph */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-8 flex flex-col justify-between space-y-5 col-span-1 lg:col-span-2">
                <div>
                  <h2 className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 uppercase mb-1 flex items-center gap-2">
                    <Layers className="text-amber-500" size={16} />
                    Department Load Analysis
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">Relative workload metric based on number of active tickets raised per unit.</p>
                </div>

                <div className="space-y-3.5">
                  {[
                    { name: 'IT Helpdesk', count: itCount, gradient: 'bg-gradient-to-r from-blue-600 to-indigo-500', shadowColor: 'rgba(79, 70, 229, 0.3)' },
                    { name: 'Library Desk', count: libraryCount, gradient: 'bg-gradient-to-r from-emerald-500 to-teal-500', shadowColor: 'rgba(16, 185, 129, 0.3)' },
                    { name: 'Accounts Dept', count: accountsCount, gradient: 'bg-gradient-to-r from-amber-500 to-orange-500', shadowColor: 'rgba(245, 158, 11, 0.3)' },
                    { name: 'ERP operations', count: erpCount, gradient: 'bg-gradient-to-r from-violet-600 to-fuchsia-500', shadowColor: 'rgba(139, 92, 246, 0.3)' },
                    { name: 'Management', count: deanCount, gradient: 'bg-gradient-to-r from-rose-600 to-pink-500', shadowColor: 'rgba(225, 29, 72, 0.3)' }
                  ].map((dept, index) => {
                    const widthPercent = Math.max((dept.count / maxDeptLoad) * 100, 4);
                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-slate-655 dark:text-slate-300">{dept.name}</span>
                          <span className="text-slate-500 dark:text-slate-400">{dept.count} active</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden relative">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${dept.gradient}`}
                            style={{ 
                              width: `${widthPercent}%`,
                              boxShadow: `0 0 8px ${dept.shadowColor}`
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[10px] font-bold text-slate-400 text-center uppercase tracking-widest pt-1">
                  Live Workload Balance Indicator
                </div>
              </div>

            </div>
          )}

          {/* ACADEMIC HEALTH TAB */}
          {activeTab === 'Academic Health' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6">
                <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-2">
                  University Academic Health & Operations
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold mb-6">
                  Monitor crucial institutional health metrics. Click on "Faculty On Leave Today" to inspect today's absences registry and active substitute assignments.
                </p>
                
                <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
                  
                  {/* Card 1: Attendance Defaulters */}
                  <div className="flex flex-row justify-between items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Global Attendance Defaulters</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">142 Students</span>
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-455 flex items-center gap-0.5 bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5 rounded-full">
                          <TrendingDown size={12} />
                          &lt; 75%
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-455 dark:text-slate-400 font-semibold block">Flagged for attendance shortage</span>
                    </div>
                    <div className="bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-455 p-3.5 rounded-xl shadow-sm shrink-0">
                      <AlertCircle size={22} />
                    </div>
                  </div>

                  {/* Card 2: Average IA Performance */}
                  <div 
                    onClick={() => setIsRankingModalOpen(true)}
                    className="flex flex-row justify-between items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition duration-200"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Average IA Performance</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">78%</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-455 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          Average
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-455 dark:text-slate-400 font-semibold block">University Course Median (Click to View Ranking)</span>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-455 p-3.5 rounded-xl shadow-sm shrink-0">
                      <Activity size={22} />
                    </div>
                  </div>

                  {/* Card 3: Semester Exam Performance */}
                  <div 
                    onClick={() => setIsRankingModalOpen(true)}
                    className="flex flex-row justify-between items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition duration-200"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Semester Exam Performance</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">82%</span>
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                          University Median
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-455 dark:text-slate-400 font-semibold block">Global term assessment distribution (Click to View Ranking)</span>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-455 p-3.5 rounded-xl shadow-sm shrink-0">
                      <CheckCircle size={22} />
                    </div>
                  </div>

                  {/* Card 4: Faculty On Leave Today */}
                  <div 
                    onClick={() => setIsFacultyLeaveModalOpen(true)}
                    className="flex flex-row justify-between items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition duration-200"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Faculty On Leave Today</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">4 Faculty Members</span>
                      </div>
                      <span className="text-[10px] text-indigo-650 dark:text-indigo-400 font-bold block">
                        Inspect Registry &rarr;
                      </span>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-455 p-3.5 rounded-xl shadow-sm shrink-0">
                      <User size={22} />
                    </div>
                  </div>

                  {/* Card 5: Active Department Audits */}
                  <div className="flex flex-row justify-between items-center p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Active Department Audits</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">2 Pending</span>
                        <span className="text-[10px] text-blue-600 dark:text-blue-450 font-bold bg-blue-500/10 px-2 py-0.5 rounded animate-pulse">
                          Review
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-455 dark:text-slate-400 font-semibold block">IT & Library reviews scheduled</span>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/30 text-blue-605 dark:text-blue-455 p-3.5 rounded-xl shadow-sm shrink-0">
                      <Shield size={22} />
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* SUPPORT TICKETS TAB */}
          {activeTab === 'Support Tickets' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-6 flex-1 flex flex-col min-h-[calc(100vh-14rem)] animate-in fade-in duration-200">
              
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Support Ticket Ledger</h2>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Central repository for all support disputes logged university-wide.</p>
                </div>

                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 flex-1 xl:max-w-4xl justify-end">
                  {/* Search Bar */}
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Search size={16} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Search by ID, roll number, student name, subject..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs font-semibold text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Advanced Dropdown Filters */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <SlidersHorizontal size={12} className="text-slate-400" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Filters:</span>
                    </div>
                    
                    {/* Department filter */}
                    <select 
                      value={departmentFilter}
                      onChange={(e) => setDepartmentFilter(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-2 cursor-pointer focus:outline-none"
                    >
                      <option value="All">All Units</option>
                      <option value="it">IT Department</option>
                      <option value="library">Library Desk</option>
                      <option value="accounts">Accounts Dept</option>
                      <option value="erp">ERP Team</option>
                      <option value="dean">Management</option>
                    </select>

                    {/* Status filter */}
                    <select 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-2 cursor-pointer focus:outline-none"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    {/* Urgency filter */}
                    <select 
                      value={urgencyFilter}
                      onChange={(e) => setUrgencyFilter(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-2 cursor-pointer focus:outline-none"
                    >
                      <option value="All">All Urgencies</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ticket Listing Ledger */}
              {loading ? (
                <div className="py-20 text-center space-y-3 flex-1 flex flex-col justify-center items-center">
                  <RefreshCw className="animate-spin text-indigo-600" size={32} />
                  <p className="text-slate-400 font-semibold text-sm">Aggregating ERP database layers...</p>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="py-20 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex-1 flex flex-col justify-center items-center">
                  <HelpCircle size={40} className="text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <h4 className="font-bold text-slate-800 dark:text-white mb-1">No Tickets Cataloged</h4>
                  <p className="text-slate-400 text-xs font-semibold">There are no records matching your active filter states.</p>
                </div>
              ) : (
                <div className="overflow-x-auto flex-1">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-bold tracking-wider uppercase text-slate-400">
                        <th className="px-6 py-4">Ticket ID</th>
                        <th className="px-6 py-4">Student Details</th>
                        <th className="px-6 py-4">Route Assignment</th>
                        <th className="px-6 py-4">Issue Subject</th>
                        <th className="px-6 py-4">Urgency</th>
                        <th className="px-6 py-4">Submission Date</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Intervene</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs font-semibold">
                      {filteredTickets.map(ticket => (
                        <tr 
                          key={ticket.id} 
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer ${selectedTicket?.id === ticket.id ? 'bg-indigo-50/20 dark:bg-indigo-900/10' : ''}`}
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <td className="px-6 py-4 font-mono text-slate-400 dark:text-slate-500">
                            #{ticket.id?.toString().substring(0, 8).toUpperCase() || 'LOCAL'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-slate-900 dark:text-white font-bold">{ticket.student_name}</span>
                              <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 uppercase mt-0.5">{ticket.student_roll}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase ${
                              ticket.department_target === 'dean'
                                ? 'bg-purple-50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/35 text-purple-650 dark:text-purple-400'
                                : 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-150 dark:border-indigo-900/35 text-indigo-650 dark:text-indigo-400'
                            }`}>
                              {ticket.department || 'Unassigned'}
                            </span>
                          </td>
                          <td className="px-6 py-4 max-w-xs truncate text-slate-800 dark:text-slate-205">
                            {ticket.subject}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                              ticket.urgency === 'critical' 
                                ? 'bg-rose-50 border-rose-200 text-rose-650 dark:bg-rose-950/20 dark:border-rose-955/40 dark:text-rose-400' 
                                : ticket.urgency === 'high'
                                  ? 'bg-amber-50 border-amber-200 text-amber-650 dark:bg-amber-950/20 dark:border-amber-955/40 dark:text-amber-400'
                                  : 'bg-slate-50 border-slate-200 text-slate-655 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                            }`}>
                              {ticket.urgency}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                            {new Date(ticket.created_at || new Date()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase px-2 py-0.5 rounded-lg ${
                              ticket.status === 'Open'
                                ? 'bg-blue-105 text-blue-800 dark:bg-blue-955 dark:text-blue-400'
                                : ticket.status === 'In Progress'
                                  ? 'bg-amber-105 text-amber-800 dark:bg-amber-955 dark:text-amber-400'
                                  : 'bg-emerald-105 text-emerald-800 dark:bg-emerald-955 dark:text-emerald-400'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                ticket.status === 'Open' ? 'bg-blue-500' : ticket.status === 'In Progress' ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}></span>
                              {ticket.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="p-1.5 rounded bg-slate-100 hover:bg-indigo-600 dark:bg-slate-950 dark:hover:bg-indigo-900 hover:text-white text-slate-400 transition-colors">
                              <ChevronRight size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* APPROVALS TAB */}
          {activeTab === 'Approvals' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-6 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-550/10 p-2.5 rounded-xl text-amber-600 dark:text-amber-400">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Executive Approvals Queue</h2>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">Authorize high-level curriculum, disciplinary, and financial changes.</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto mt-4">
                {approvals.length === 0 ? (
                  <div className="py-20 text-center flex flex-col justify-center items-center">
                    <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 p-4 rounded-full mb-3 animate-pulse">
                      <CheckCircle size={32} />
                    </div>
                    <h4 className="font-extrabold tracking-tight text-slate-800 dark:text-slate-100 text-sm">Queue Fully Processed</h4>
                    <p className="text-slate-450 dark:text-slate-400 text-xs mt-1 font-semibold">There are no pending actions requiring executive approval today.</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400 dark:text-gray-500 tracking-wider">
                        <th className="py-3 px-4">Request Type</th>
                        <th className="py-3 px-4">Submitted By</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {approvals.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-1">
                              <span className={`self-start text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                row.type === 'Academic' 
                                  ? 'bg-blue-50 text-blue-650 dark:bg-blue-950/40 dark:text-blue-400' 
                                  : row.type === 'Discipline'
                                    ? 'bg-rose-50 text-rose-650 dark:bg-rose-950/40 dark:text-rose-400'
                                    : 'bg-amber-50 text-amber-650 dark:bg-amber-950/40 dark:text-amber-450'
                              }`}>
                                {row.type}
                              </span>
                              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{row.title}</span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-relaxed">{row.details}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                            {row.submitted_by}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-500 dark:text-slate-400">
                            {row.date}
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              row.status === 'Approved'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                row.status === 'Approved' ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}></span>
                              {row.status}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            {row.status === 'Pending' ? (
                              <button 
                                onClick={() => handleApprove(row.id, row.title)}
                                className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 shadow-sm font-bold text-xs transition-colors cursor-pointer"
                              >
                                Approve
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400 dark:text-slate-500 font-bold">Processed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* CAMPUS SETTINGS TAB */}
          {activeTab === 'Campus Settings' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Settings Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-105 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-650/10 p-2.5 rounded-xl text-indigo-600 dark:text-indigo-400">
                      <SlidersHorizontal size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold tracking-tight text-slate-805 dark:text-slate-100">Campus Settings & Term Configuration</h2>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">Control institutional schedules, academic terms, and administrative policy deadlines.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Calendar Settings */}
                  <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-xl border border-slate-150 dark:border-slate-800/50 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                        Academic Calendar Synchronization
                      </h3>
                      <p className="text-xs text-slate-505 dark:text-slate-400 leading-relaxed font-semibold">
                        Upload the official administrative timetable to update all teacher and student portals globally. Supported formats include CSV, PDF, and ICS.
                      </p>
                    </div>

                    <div>
                      <input 
                        type="file" 
                        accept=".csv,.pdf,.ics" 
                        className="hidden" 
                        id="dean-calendar-file-upload" 
                        onChange={handleCalendarUpload} 
                      />
                      <button 
                        onClick={() => document.getElementById('dean-calendar-file-upload').click()}
                        disabled={isUploadingCalendar}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md shadow-indigo-500/10 transition-all text-xs flex items-center justify-center gap-2 border border-transparent cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                      >
                        <Upload size={14} />
                        {isUploadingCalendar ? 'Processing Calendar...' : 'Upload Academic Calendar (PDF/CSV/ICS)'}
                      </button>
                    </div>
                  </div>

                  {/* Term Controls Policy */}
                  <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-xl border border-slate-150 dark:border-slate-800/50 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Active Term Status
                      </h3>
                      <p className="text-xs text-slate-505 dark:text-slate-400 leading-relaxed font-semibold">
                        The current active academic session is **Term 1 - 2026**. Changing the term configuration will automatically archive historical student and teacher records.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status: ACTIVE</span>
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/15 text-[10px] font-bold px-2.5 py-1 rounded-md">
                        Audit Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* System Audit Logs */}
              <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl text-slate-600 dark:text-slate-350">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-800 dark:text-slate-100">System Audit Logs</h2>
                    <p className="text-xs text-slate-400 font-medium mt-0.5">Registry of automated campus tasks, calendar updates, and marks freeze configurations.</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs font-semibold">
                    <thead>
                      <tr className="bg-slate-50/85 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-bold tracking-wider uppercase text-slate-400">
                        <th className="px-6 py-4">Timestamp</th>
                        <th className="px-6 py-4">User / Agent</th>
                        <th className="px-6 py-4">Action</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-[11px] font-semibold text-slate-655 dark:text-slate-350">
                      {[
                        { time: '2026-05-23T05:42:00Z', user: 'Automated Backup System', action: 'System Backup', status: 'completed', details: 'Database snapshot archived to secure cloud store.' },
                        { time: '2026-05-22T14:15:30Z', user: 'Dean Office Superuser', action: 'Calendar Update', status: 'success', details: 'Administrative calendar synchronized, 1 new academic holiday scheduled.' },
                        { time: '2026-05-22T09:30:15Z', user: 'Academic Audit Engine', action: 'Marks Freeze Evaluation', status: 'success', details: 'Term 1 grade access status frozen for IT faculty.' },
                        { time: '2026-05-21T18:05:45Z', user: 'Accounts Auto-Billing', action: 'Financial Reconciliation', status: 'warning', details: 'Transaction discrepancies identified in ECE registration receipts.' }
                      ].map((log, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4 text-slate-400 dark:text-slate-500 font-mono">
                            {new Date(log.time).toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                            {log.user}
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded font-mono uppercase text-[9px] font-bold">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                              log.status === 'completed' || log.status === 'success'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                            {log.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'Profile' && (
            <div className="max-w-4xl mx-auto w-full bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-8 animate-in fade-in duration-200">
              <div className="flex flex-col md:flex-row items-center gap-6 border-b border-slate-100 dark:border-slate-805 pb-6">
                <div className="w-24 h-24 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-3xl shadow-lg shadow-indigo-500/20 uppercase">
                  DE
                </div>
                
                <div className="text-center md:text-left space-y-1.5">
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Dr. Ramachandra G. Bhat</h2>
                  <p className="text-sm font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider">Vice Chancellor & Dean of Academics</p>
                  <p className="text-xs text-slate-400 font-semibold flex items-center justify-center md:justify-start gap-1">
                    <Building size={12} />
                    Office of Academic Affairs, Senate Block
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Executive Contact Info</h3>
                  <div className="space-y-2 text-xs font-semibold">
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">Institutional Email</span>
                      <span className="text-slate-850 dark:text-slate-200 font-bold">dean@s-vyasa.edu.in</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">Office Helpline</span>
                      <span className="text-slate-850 dark:text-slate-200 font-bold">+91 80 2263 5333</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">Campus Location</span>
                      <span className="text-slate-850 dark:text-slate-200 font-bold">Senate Block, Prashanti Kutiram</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Credentials & Tenure</h3>
                  <div className="space-y-2 text-xs font-semibold">
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">Primary Qualifications</span>
                      <span className="text-slate-850 dark:text-slate-200 font-bold text-right">Ph.D. in Yoga Philosophy, M.Sc. in Computer Science</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">Security Access Role</span>
                      <span className="text-amber-655 dark:text-amber-450 font-black uppercase">Administrative Superuser</span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800/80 p-3 rounded-xl flex justify-between">
                      <span className="text-slate-400">System Privileges</span>
                      <span className="bg-indigo-600/10 text-indigo-650 dark:text-indigo-400 px-2 py-0.5 rounded font-bold">Full Override Active</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Authorized Administrative Privileges</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Superuser System Overrides',
                    'Institutional Calendar Synchronization',
                    'Curriculum & Syllabus Approval authority',
                    'Departmental Load Intervention',
                    'Faculty Leave Registry Audit',
                    'Disciplinary Board Supervision',
                    'Cross-departmental Ticket Re-routing'
                  ].map((priv, idx) => (
                    <span key={idx} className="bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50 text-[10px] font-bold px-3 py-1.5 rounded-lg">
                      {priv}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Faculty Leave Detail Modal */}
      {isFacultyLeaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200" 
            onClick={() => setIsFacultyLeaveModalOpen(false)}
          ></div>
          
          {/* Modal Box */}
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 shadow-2xl rounded-2xl p-6 space-y-6 overflow-hidden animate-in zoom-in-95 duration-200 z-10">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-extrabold text-lg text-slate-905 dark:text-white flex items-center gap-2">
                  <User className="text-indigo-500" size={20} />
                  Absent Faculty Registry
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Daily leave records and active substitute assignments.</p>
              </div>
              <button 
                onClick={() => setIsFacultyLeaveModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-655 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto max-h-[400px]">
              <table className="w-full border-collapse text-left text-xs font-semibold">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-bold tracking-wider uppercase text-slate-400">
                    <th className="px-6 py-4">Faculty Name</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Leave Type</th>
                    <th className="px-6 py-4">Reason / Notes</th>
                    <th className="px-6 py-4">Substitute Assigned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {absentFaculty.map((fac, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        {fac.name}
                      </td>
                      <td className="px-6 py-4">
                        {fac.department}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                          fac.leaveType === 'Medical'
                            ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-955/20 dark:border-rose-955/40 dark:text-rose-400'
                            : fac.leaveType === 'Casual'
                              ? 'bg-amber-50 border-amber-205 text-amber-600 dark:bg-amber-955/20 dark:border-amber-955/40 dark:text-amber-400'
                              : 'bg-blue-50 border-blue-205 text-blue-600 dark:bg-blue-955/20 dark:border-blue-955/40 dark:text-blue-400'
                        }`}>
                          {fac.leaveType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 italic">
                        "{fac.reason}"
                      </td>
                      <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400">
                        {fac.substitute}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsFacultyLeaveModalOpen(false)}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-indigo-500/10"
              >
                Close Registry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Student Performance Ranking Modal */}
      {isRankingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200" 
            onClick={() => setIsRankingModalOpen(false)}
          ></div>
          
          {/* Modal Box */}
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-6 space-y-6 overflow-hidden z-10 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  🏆 Global Student Performance Ranking
                </h3>
                <p className="text-xs text-slate-455 dark:text-slate-400 font-medium mt-0.5">Academic assessment analysis across all campus branches.</p>
              </div>
              <button 
                onClick={() => setIsRankingModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-655 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs font-semibold">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800/80 text-xs font-bold tracking-wider uppercase text-slate-400">
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Branch</th>
                    <th className="px-4 py-3">Percentage</th>
                    <th className="px-4 py-3 text-right">Status / Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {sortedStudents.map((stud, idx) => {
                    const isTop1 = idx === 0;
                    const isLast = idx === sortedStudents.length - 1;
                    
                    let rowStyle = "hover:bg-slate-50/30 dark:hover:bg-slate-800/20";
                    if (isTop1) {
                      rowStyle = "bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-900/40 rounded-xl";
                    } else if (isLast) {
                      rowStyle = "bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300 font-bold border border-rose-200 dark:border-rose-900/40 rounded-xl";
                    }

                    return (
                      <tr key={idx} className={`${rowStyle} transition-colors`}>
                        <td className="px-4 py-3.5 font-bold">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3.5">
                          {stud.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                          {stud.branch}
                        </td>
                        <td className="px-4 py-3.5 font-mono">
                          {stud.percentage}%
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {isTop1 && (
                            <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10px] px-2 py-0.5 rounded font-bold">
                              🏆 Rank 1
                            </span>
                          )}
                          {isLast && (
                            <span className="bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 text-[10px] px-2 py-0.5 rounded font-bold">
                              ⚠️ Needs Attention
                            </span>
                          )}
                          {!isTop1 && !isLast && (
                            <span className="text-slate-400 dark:text-slate-500 font-normal">
                              Standard
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsRankingModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-indigo-500/10"
              >
                Close Ranking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dean Oversight Intervention Slideout Drawer */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedTicket(null)}></div>
          
          {/* Panel */}
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 shadow-2xl h-full flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-250">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                  <Bookmark size={10} className="text-indigo-500" />
                  Dean Administrative Panel • ID #{selectedTicket.id?.toString().substring(0, 8).toUpperCase() || 'LOCAL'}
                </span>
                <h3 className="font-extrabold text-lg tracking-tight text-slate-850 dark:text-slate-100 mt-1 leading-tight">{selectedTicket.subject}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${
                    selectedTicket.urgency === 'critical' ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900'
                  }`}>
                    {selectedTicket.urgency} Urgency
                  </span>
                  <span className="text-slate-300 dark:text-gray-600">•</span>
                  <span className="text-[10px] text-slate-400 font-bold">{new Date(selectedTicket.created_at || new Date()).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors font-bold text-xl leading-none"
              >
                &times;
              </button>
            </div>

            {/* Details Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Student Details Card */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/50 dark:border-transparent flex items-center gap-3">
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
                  <User size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Raised By Student</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">{selectedTicket.student_name}</p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">{selectedTicket.student_roll}</p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detailed Description</h4>
                <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-gray-300 border border-slate-100 dark:border-transparent whitespace-pre-wrap font-semibold">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Administrative Intervention Zone */}
              <div className="space-y-4 pt-4 border-t border-slate-150 dark:border-slate-800/80">
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity size={14} className="text-indigo-500" />
                  Dean Executive Overrides
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Intervention 1: Escalate Urgency */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Escalate Urgency Level</label>
                    <select 
                      value={selectedTicket.urgency} 
                      onChange={(e) => handleUpdateUrgency(selectedTicket.id, e.target.value)}
                      disabled={isUpdatingTicket}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                    >
                      <option value="low">Low - Routine</option>
                      <option value="medium">Medium - Normal</option>
                      <option value="high">High - Immediate</option>
                      <option value="critical">Critical - System Down</option>
                    </select>
                  </div>

                  {/* Intervention 2: Re-Route Department */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Re-Route Departmental Desk</label>
                    <select 
                      value={selectedTicket.department} 
                      onChange={(e) => handleRerouteTicket(selectedTicket.id, e.target.value)}
                      disabled={isUpdatingTicket}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                    >
                      <option value="IT Department">IT Department</option>
                      <option value="Library">Library Operations</option>
                      <option value="Accounts">Accounts & Finance</option>
                      <option value="ERP Team">ERP Technical Team</option>
                      <option value="Management/Dean">Management/Dean</option>
                    </select>
                  </div>
                </div>

                {/* Intervention 3: Status Override */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Administrative Status Override</label>
                  <div className="flex gap-2">
                    {['Open', 'In Progress', 'Resolved'].map(st => (
                      <button
                        key={st}
                        disabled={isUpdatingTicket}
                        onClick={() => handleUpdateStatus(selectedTicket.id, st)}
                        className={`flex-1 py-1.5 rounded-lg border text-xs font-bold shadow-sm transition-all cursor-pointer ${
                          selectedTicket.status === st
                            ? st === 'Resolved' 
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-emerald-500/20'
                              : st === 'In Progress' 
                                ? 'bg-amber-500 border-amber-500 text-white shadow-amber-500/20'
                                : 'bg-blue-600 border-blue-600 text-white shadow-blue-500/20'
                            : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* staff Commentary */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare size={12} />
                  Staff Commentary & Trail ({selectedTicket.comments?.length || 0})
                </h4>

                {/* Comment Logs */}
                <div className="space-y-3">
                  {(!selectedTicket.comments || selectedTicket.comments.length === 0) ? (
                    <p className="text-[10px] text-slate-400 dark:text-gray-500 font-bold italic text-center py-4">No internal commentary has been logged yet.</p>
                  ) : (
                    selectedTicket.comments.map((comm, index) => {
                      const isDeanNote = comm.author.toLowerCase().includes('dean');
                      return (
                        <div 
                          key={index} 
                          className={`p-3 rounded-lg border text-[11px] font-semibold ${
                            isDeanNote 
                              ? 'bg-amber-500/10 border-amber-500/20 dark:bg-amber-500/5' 
                              : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-transparent'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className={`font-black uppercase text-[10px] ${isDeanNote ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                              {comm.author}
                            </span>
                            <span className="text-[9px] text-slate-400 dark:text-gray-500 font-bold">
                              {new Date(comm.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                          <p className={`leading-relaxed whitespace-pre-wrap ${isDeanNote ? 'text-slate-900 dark:text-slate-100 font-bold' : 'text-slate-700 dark:text-slate-300 font-medium'}`}>
                            {comm.text}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add Comment input */}
                <form onSubmit={handleAddExecutiveNote} className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Issue an official executive directive or note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      disabled={isUpdatingTicket}
                      className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white font-semibold"
                    />
                    <button
                      type="submit"
                      disabled={isUpdatingTicket || !newNote.trim()}
                      className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-500/10"
                    >
                      <Send size={12} />
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-400 font-semibold italic">Note: Executive comments will be highlighted gold in the public logs.</p>
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
