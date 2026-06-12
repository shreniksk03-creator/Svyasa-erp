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
  Building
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
    subject: 'Dean Request: Tuition scholarship verification',
    description: 'Applying for national merit-cum-means scholarship. Requesting verification signature and college seal from Dean/Management.',
    department_target: 'dean',
    urgency: 'low',
    status: 'Open',
    created_at: '2026-05-20T16:00:00Z',
    comments: []
  }
];

export default function DepartmentDashboard({ role: defaultRole }) {
  const navigate = useNavigate();
  const [role, setRole] = useState(defaultRole || 'it');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const local = localStorage.getItem('theme');
    if (local) return local === 'dark';
    return document.documentElement.classList.contains('dark');
  });
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  // Filtering & searching states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  
  // Comment entry state
  const [newComment, setNewComment] = useState('');
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Read active session profile to override role if session is set up
  useEffect(() => {
    const fetchSessionRole = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();
          if (profile?.role && ['it', 'library', 'accounts', 'erp'].includes(profile.role)) {
            setRole(profile.role);
          }
        }
      } catch (err) {
        console.warn("Could not determine dynamic profile role, using default override.", err);
      }
    };
    fetchSessionRole();
  }, []);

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
        // Enriched mapping with offline cache synchronization
        const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
        
        // Merge Supabase entries with local notes/comments or new tickets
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
      console.warn("Failed to fetch Supabase tickets. Merging fallback offline system:", err);
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      setTickets(localTickets);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [role]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error(err);
    }
    toast.success("Logged out successfully");
    navigate('/');
  };

  const handleUpdateStatus = async (ticketId, nextStatus) => {
    setIsUpdatingTicket(true);
    try {
      // Update locally
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      // Update state
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: nextStatus } : t));
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(prev => ({ ...prev, status: nextStatus }));
      }

      // Supabase async sync
      const { error } = await supabase
        .from('support_tickets')
        .update({ status: nextStatus })
        .eq('id', ticketId);

      if (error) throw error;
      toast.success(`Ticket status updated to ${nextStatus}`);
    } catch (err) {
      console.warn("Supabase sync pending, saved status update locally:", err.message);
      toast.success(`Ticket status updated to ${nextStatus} (Offline Sync)`);
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTicket) return;

    setIsUpdatingTicket(true);
    const textSnippet = newComment.trim();
    const commentObj = {
      author: `${role.toUpperCase()} Admin Staff`,
      text: textSnippet,
      timestamp: new Date().toISOString()
    };

    try {
      const updatedComments = [...(selectedTicket.comments || []), commentObj];
      
      // Save locally
      const localTickets = JSON.parse(localStorage.getItem('modern_erp_support_tickets') || '[]');
      const updatedLocal = localTickets.map(t => t.id === selectedTicket.id ? { ...t, comments: updatedComments } : t);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(updatedLocal));

      // Update State
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, comments: updatedComments } : t));
      setSelectedTicket(prev => ({ ...prev, comments: updatedComments }));
      setNewComment('');

      // Supabase async sync
      const { error } = await supabase
        .from('support_tickets')
        .update({ comments: updatedComments })
        .eq('id', selectedTicket.id);

      if (error) throw error;
      toast.success("Staff commentary added.");
    } catch (err) {
      console.warn("Supabase comments sync pending, updated local storage tracker:", err.message);
      toast.success("Staff commentary added (Offline Cache)");
    } finally {
      setIsUpdatingTicket(false);
    }
  };

  const getDepartmentTitle = (roleName) => {
    switch (roleName) {
      case 'it': return 'IT Helpdesk System';
      case 'library': return 'Library Operations Hub';
      case 'accounts': return 'Finance & Accounts Ledger';
      case 'erp': return 'ERP Operations Center';
      default: return 'Department Support Center';
    }
  };

  // Filter and Search tickets assigned to THIS department
  const departmentTickets = tickets.filter(t => t.department_target === role);
  
  const filteredTickets = departmentTickets.filter(ticket => {
    const matchesSearch = 
      ticket.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.student_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.student_roll?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    const matchesUrgency = urgencyFilter === 'All' || ticket.urgency === urgencyFilter;
    
    return matchesSearch && matchesStatus && matchesUrgency;
  });

  // Analytics counts
  const totalCount = departmentTickets.length;
  const openCount = departmentTickets.filter(t => t.status === 'Open').length;
  const inProgressCount = departmentTickets.filter(t => t.status === 'In Progress').length;
  const resolvedCount = departmentTickets.filter(t => t.status === 'Resolved').length;

  const getDeptAccentClass = () => {
    switch (role) {
      case 'it': return 'border-t-4 border-t-blue-500';
      case 'library': return 'border-t-4 border-t-emerald-500';
      case 'accounts': return 'border-t-4 border-t-amber-500';
      case 'erp': return 'border-t-4 border-t-indigo-500';
      default: return '';
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen w-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300 flex flex-col font-sans">
      
      {/* Top Banner Header */}
      <header className="bg-slate-950 text-white border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-500/20">
            <Building size={20} />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight">S-VYASA ERP Portal</h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{getDepartmentTitle(role)}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)} 
            className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-bold capitalize text-slate-200">{role} Desk Agent</span>
            <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest flex items-center gap-1 mt-0.5 justify-end">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping"></span> Online
            </span>
          </div>

          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white transition-all text-sm font-bold flex items-center gap-2 cursor-pointer border border-rose-500/15"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8 space-y-8">
        
        {/* Statistical Summary Metric Blocks */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={`bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-800/40 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center relative overflow-hidden ${getDeptAccentClass()}`}>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">Total Tickets Assigned</h3>
            <span className="text-3xl font-black text-slate-900 dark:text-white">{loading ? '...' : totalCount}</span>
          </div>

          <div className={`bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-800/40 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center relative overflow-hidden ${getDeptAccentClass()}`}>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">Open Issues</h3>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black text-slate-900 dark:text-white">{loading ? '...' : openCount}</span>
              {openCount > 0 && <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">Needs Action</span>}
            </div>
          </div>

          <div className={`bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-800/40 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center relative overflow-hidden ${getDeptAccentClass()}`}>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">In Progress</h3>
            <span className="text-3xl font-black text-slate-900 dark:text-white">{loading ? '...' : inProgressCount}</span>
          </div>

          <div className={`bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-800/40 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center relative overflow-hidden ${getDeptAccentClass()}`}>
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mb-2">Resolved</h3>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-black text-slate-900 dark:text-white">{loading ? '...' : resolvedCount}</span>
              {totalCount > 0 && resolvedCount === totalCount && <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">All Clear!</span>}
            </div>
          </div>
        </div>

        {/* Filters and List view */}
        <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-gray-800/40 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Search tickets by ID, subject, roll number..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm font-medium text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-3 self-end md:self-auto flex-wrap">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filters:</span>
              </div>
              
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select 
                value={urgencyFilter}
                onChange={(e) => setUrgencyFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-none"
              >
                <option value="All">All Urgencies</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Ticket Listing Table */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <RefreshCw className="animate-spin text-blue-600 mx-auto" size={32} />
              <p className="text-slate-400 font-semibold">Synchronizing support logs...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <HelpCircle size={40} className="text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 dark:text-white mb-1">No Support Tickets Found</h4>
              <p className="text-slate-400 text-sm font-medium">There are no tickets matching your active search/filter criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Ticket ID</th>
                    <th className="px-6 py-4">Student Details</th>
                    <th className="px-6 py-4">Issue Subject</th>
                    <th className="px-6 py-4">Urgency</th>
                    <th className="px-6 py-4">Submitted Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Oversight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm font-medium">
                  {filteredTickets.map(ticket => (
                    <tr 
                      key={ticket.id} 
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer ${selectedTicket?.id === ticket.id ? 'bg-blue-50/20 dark:bg-blue-900/10' : ''}`}
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <td className="px-6 py-4 font-mono text-slate-400 dark:text-slate-500 text-xs">
                        #{ticket.id?.toString().substring(0, 8).toUpperCase() || 'LOCAL'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-slate-900 dark:text-white font-bold">{ticket.student_name}</span>
                          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase mt-0.5">{ticket.student_roll}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-slate-800 dark:text-slate-200">
                        {ticket.subject}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border uppercase ${
                          ticket.urgency === 'critical' 
                            ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-950/40 dark:text-rose-400' 
                            : ticket.urgency === 'high'
                              ? 'bg-amber-50 border-amber-200 text-amber-600 dark:bg-amber-950/20 dark:border-amber-950/40 dark:text-amber-400'
                              : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400'
                        }`}>
                          {ticket.urgency}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                        {new Date(ticket.created_at || new Date()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-lg ${
                          ticket.status === 'Open'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400'
                            : ticket.status === 'In Progress'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            ticket.status === 'Open' ? 'bg-blue-500' : ticket.status === 'In Progress' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}></span>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-1 rounded bg-slate-100 hover:bg-blue-600 dark:bg-slate-900 dark:hover:bg-blue-900 hover:text-white text-slate-400 transition-colors">
                          <ChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Ticket Details Drawer */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedTicket(null)}></div>
          
          {/* Panel */}
          <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 shadow-2xl h-full flex flex-col border-l border-slate-200 dark:border-transparent animate-in slide-in-from-right duration-250">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-400 font-mono">TICKET ID #{selectedTicket.id?.toString().substring(0, 8).toUpperCase() || 'LOCAL'}</span>
                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white mt-1 leading-tight">{selectedTicket.subject}</h3>
                <div className="flex items-center gap-2 mt-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    selectedTicket.urgency === 'critical' ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20' : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-900'
                  }`}>
                    {selectedTicket.urgency} Urgency
                  </span>
                  <span className="text-slate-300 dark:text-gray-600">•</span>
                  <span className="text-xs text-slate-400 font-medium">{new Date(selectedTicket.created_at || new Date()).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors font-bold text-xl leading-none"
              >
                &times;
              </button>
            </div>

            {/* Details Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Student Details Card */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/50 dark:border-transparent flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
                  <User size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Submitted By</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">{selectedTicket.student_name}</p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">{selectedTicket.student_roll}</p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Issue Description</h4>
                <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-gray-300 border border-slate-100 dark:border-transparent whitespace-pre-wrap font-medium">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Status Update Options */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ticket Management Actions</h4>
                <div className="flex items-center gap-3">
                  <button
                    disabled={isUpdatingTicket}
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'Open')}
                    className={`flex-1 py-2 rounded-lg font-bold text-xs border shadow-sm transition-all cursor-pointer ${
                      selectedTicket.status === 'Open'
                        ? 'bg-blue-600 border-blue-600 text-white shadow-blue-500/20'
                        : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Set Open
                  </button>
                  <button
                    disabled={isUpdatingTicket}
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'In Progress')}
                    className={`flex-1 py-2 rounded-lg font-bold text-xs border shadow-sm transition-all cursor-pointer ${
                      selectedTicket.status === 'In Progress'
                        ? 'bg-amber-500 border-amber-500 text-white shadow-amber-500/20'
                        : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Set In Progress
                  </button>
                  <button
                    disabled={isUpdatingTicket}
                    onClick={() => handleUpdateStatus(selectedTicket.id, 'Resolved')}
                    className={`flex-1 py-2 rounded-lg font-bold text-xs border shadow-sm transition-all cursor-pointer ${
                      selectedTicket.status === 'Resolved'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-emerald-500/20'
                        : 'bg-white hover:bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Set Resolved
                  </button>
                </div>
              </div>

              {/* staff Commentary */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare size={14} />
                  Staff Commentary & Trail ({selectedTicket.comments?.length || 0})
                </h4>

                {/* Comment Logs */}
                <div className="space-y-3.5">
                  {(!selectedTicket.comments || selectedTicket.comments.length === 0) ? (
                    <p className="text-xs text-slate-400 dark:text-gray-500 font-semibold italic text-center py-4">No internal commentary has been logged yet.</p>
                  ) : (
                    selectedTicket.comments.map((comm, index) => (
                      <div key={index} className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-100 dark:border-transparent text-xs font-medium">
                        <div className="flex justify-between items-center text-slate-400 dark:text-gray-500 mb-1">
                          <span className="font-bold text-blue-600 dark:text-blue-400 uppercase">{comm.author}</span>
                          <span>{new Date(comm.timestamp).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{comm.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Comment input */}
                <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Log staff response or action taken..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    disabled={isUpdatingTicket}
                    className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white font-medium"
                  />
                  <button
                    type="submit"
                    disabled={isUpdatingTicket || !newComment.trim()}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    <Send size={14} />
                  </button>
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
