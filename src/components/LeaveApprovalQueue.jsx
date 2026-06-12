import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';
import {
  ClipboardList,
  Calendar,
  User,
  FileText,
  CheckCircle,
  XCircle,
  Eye,
  Inbox,
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function LeaveApprovalQueue({ isSubTab }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('leave_requests')
        .select(`
          *,
          profiles:student_id (
            full_name,
            usn,
            branch
          )
        `)
        .eq('status', 'Pending')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setRequests(data || []);
    } catch (err) {
      console.error('Error fetching leave requests:', err);
      setError(err.message || 'Failed to load leave requests. Please ensure database schema is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const handleAction = async (id, newStatus) => {
    const originalRequests = [...requests];
    const request = originalRequests.find(r => r.id === id);
    
    // 1. Optimistic Update (instantly remove from list)
    setRequests(prev => prev.filter(r => r.id !== id));
    
    // Create status-specific message
    const isApproval = newStatus === 'Approved';
    const actionText = isApproval ? 'approved' : 'rejected';

    try {
      // 2. Perform DB update
      const { error: updateError } = await supabase
        .from('leave_requests')
        .update({ status: newStatus })
        .eq('id', id);

      if (updateError) throw updateError;
      
      // Auto-Sync Engine
      if (newStatus === 'Approved' && request) {
        const start = new Date(request.start_date);
        const end = new Date(request.end_date);
        const dates = [];
        let current = new Date(start);
        
        while (current <= end) {
          const day = current.getDay();
          const isWeekend = day === 0 || day === 6; // Sunday = 0, Saturday = 6
          if (!isWeekend) {
            const yyyy = current.getFullYear();
            const mm = String(current.getMonth() + 1).padStart(2, '0');
            const dd = String(current.getDate()).padStart(2, '0');
            dates.push(`${yyyy}-${mm}-${dd}`);
          }
          current.setDate(current.getDate() + 1);
        }
        
        if (dates.length > 0) {
          const upsertData = dates.map(d => ({
            student_id: request.student_id,
            date: d,
            status: 'OD',
            marked_by: 'System Auto-Sync'
          }));
          
          const { error: upsertError } = await supabase
            .from('attendance_logs')
            .upsert(upsertData, { onConflict: 'student_id,date' });
            
          if (upsertError) throw upsertError;
        }
        toast.success("Leave approved and attendance logs automatically updated to OD.");
      } else {
        toast.success(`Leave request ${actionText} successfully!`);
      }
    } catch (err) {
      console.error(`Error performing leave action ${newStatus}:`, err);
      toast.error(err.message || `Failed to ${newStatus.toLowerCase()} leave request.`);
      
      // 3. Rollback on failure
      setRequests(originalRequests);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '---';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return 0;
    const diffTime = Math.abs(new Date(end) - new Date(start));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <div className={`flex-grow overflow-y-auto pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative transition-all duration-300 ${isSubTab ? 'pt-4' : 'pt-24'}`}>
      {/* Header section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700/40 pb-6">
        <div>
          <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="text-blue-600 dark:text-blue-400" size={32} />
            Leave Requests Approval Queue
          </h2>
          <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">
            Review and approve medical leave applications with attached medical documentation.
          </p>
        </div>
        <button
          onClick={fetchPendingRequests}
          disabled={loading}
          className="self-start md:self-auto bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-slate-700/50 text-slate-750 dark:text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-transparent cursor-pointer transition-colors flex items-center gap-1.5 focus:outline-none"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          Refresh Queue
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex gap-3 text-slate-800 dark:text-slate-300 mb-6">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm">Database System Connection Error</p>
            <p className="text-xs mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-6 shadow-md space-y-4 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="space-y-2 w-2/3">
                  <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-1/2"></div>
                </div>
                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-5/6"></div>
              </div>
              <div className="h-px bg-slate-100 dark:bg-slate-700"></div>
              <div className="flex gap-3 justify-end pt-2">
                <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-xl w-24"></div>
                <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-xl w-24"></div>
              </div>
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        /* Empty Queue State */
        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-12 text-center shadow-lg max-w-xl mx-auto flex flex-col items-center justify-center gap-4 animate-fade-in-up mt-8">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
            <Inbox size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">All Caught Up!</h3>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-sm">
              There are no pending medical or long leave requests in the approval queue at the moment.
            </p>
          </div>
        </div>
      ) : (
        /* Grid of requests */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.map((item) => {
            const studentName = item.profiles?.full_name || 'Unknown Student';
            const usn = item.profiles?.usn || '---';
            const totalDays = calculateDays(item.start_date, item.end_date);
            const initials = studentName.substring(0, 2).toUpperCase();

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent hover:border-slate-350 dark:hover:border-slate-700 rounded-2xl p-6 shadow-md hover:shadow-lg transition-all duration-300 flex flex-col justify-between group relative overflow-hidden animate-fade-in-up"
              >
                {/* Decorative background shape */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full group-hover:bg-blue-500/10 transition-colors pointer-events-none"></div>

                <div>
                  {/* Student details header */}
                  <div className="flex items-center gap-3.5 mb-4 border-b border-slate-100 dark:border-slate-700/35 pb-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/35 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm shrink-0 shadow-inner">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 dark:text-white truncate">
                        {studentName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-gray-400 font-medium mt-0.5">
                        USN: {usn}
                      </p>
                    </div>
                  </div>

                  {/* Date range details */}
                  <div className="space-y-2.5 mb-4">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-gray-300 text-sm font-semibold">
                      <Calendar size={16} className="text-slate-400" />
                      <span>{formatDate(item.start_date)} - {formatDate(item.end_date)}</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-lg text-xs font-bold shadow-sm">
                      Duration: {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
                    </div>
                  </div>

                  {/* Reason section */}
                  <div className="mb-6">
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-gray-500 mb-1">
                      Reason for Request
                    </span>
                    <p className="text-sm text-slate-600 dark:text-gray-300 bg-slate-50 dark:bg-gray-900/30 rounded-xl p-3.5 italic border-l-4 border-blue-500/40 line-clamp-3 hover:line-clamp-none transition-all duration-300 leading-relaxed font-medium">
                      "{item.reason}"
                    </p>
                  </div>
                </div>

                {/* Card actions */}
                <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-700/35 pt-4">
                  {/* View PDF / Document Link */}
                  {item.document_url && (
                    <button
                      onClick={() => window.open(item.document_url, '_blank')}
                      className="w-full flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-gray-300 font-bold text-xs py-2 px-4 rounded-xl hover:bg-slate-55 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none"
                    >
                      <Eye size={14} />
                      View Medical Document
                    </button>
                  )}

                  {/* Reject / Approve buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAction(item.id, 'Rejected')}
                      className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700/60 dark:text-slate-300 font-bold text-xs py-2.5 px-3 rounded-xl transition-all hover:shadow-sm cursor-pointer focus:outline-none"
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                    <button
                      onClick={() => handleAction(item.id, 'Approved')}
                      className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl transition-all shadow hover:shadow-md cursor-pointer focus:outline-none"
                    >
                      <CheckCircle size={14} />
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
