import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Download, AlertTriangle, AlertCircle, Lock, Info, CheckCircle, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';

export default function HallTicket({ profile, setActiveTab }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHallTicket = async () => {
      if (!profile?.id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const { data, error: fetchError } = await supabase
          .from('exam_hall_tickets')
          .select('*')
          .eq('student_id', profile.id)
          .maybeSingle();

        if (fetchError) throw fetchError;
        setTicket(data);
      } catch (err) {
        console.error("Error fetching hall ticket:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHallTicket();
  }, [profile?.id]);

  const handleDownload = () => {
    if (ticket?.document_url) {
      window.open(ticket.document_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="flex-grow overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-4xl mx-auto w-full flex flex-col gap-6 font-sans">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Examination Hall Ticket</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-semibold">Verify exam eligibility and retrieve your digital hall ticket.</p>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-6 space-y-6">
        
        {/* Exam Session Metadata */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest block font-mono">Academic Context</span>
            <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
              B.Tech CSE (AI/ML) - End Semester Examinations
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-400 font-semibold">Cycle: May/June 2026 • Term 1</p>
          </div>
          <div className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 px-3.5 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-900/30 text-xs font-bold self-start sm:self-center">
            2nd Semester
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="animate-spin text-indigo-600 mx-auto" size={32} />
            <p className="text-slate-400 font-semibold text-xs uppercase tracking-wider">Verifying registry eligibility...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border border-rose-200 dark:border-rose-900/50 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <div className="text-xs font-semibold">
              <span className="font-bold block">Registry Error</span>
              Unable to verify eligibility: {error}
            </div>
          </div>
        )}

        {/* Conditional Layouts based on Status */}
        {!loading && !error && (
          <div className="space-y-6">
            {!ticket ? (
              /* No Record Found State */
              <div className="bg-slate-50 dark:bg-slate-900/30 text-slate-700 dark:text-slate-350 border border-slate-200 dark:border-slate-800 p-6 rounded-xl text-center space-y-3">
                <Info size={32} className="text-slate-400 dark:text-slate-650 mx-auto" />
                <h4 className="font-extrabold tracking-tight text-slate-800 dark:text-slate-100 text-sm">Hall Tickets Not Released</h4>
                <p className="text-slate-450 dark:text-slate-400 text-xs font-semibold max-w-md mx-auto leading-relaxed">
                  Hall tickets for the upcoming examination cycle have not yet been released by the Registrar. Please monitor alerts for announcements.
                </p>
              </div>
            ) : ticket.status === 'Eligible' ? (
              /* Eligible State */
              <div className="space-y-4">
                <div className="bg-emerald-50 dark:bg-emerald-950/10 text-emerald-700 dark:text-emerald-400 border border-emerald-250/50 dark:border-emerald-900/40 p-4 rounded-xl flex items-center gap-3">
                  <ShieldCheck size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="text-xs font-semibold leading-relaxed">
                    <span className="font-extrabold block text-emerald-800 dark:text-emerald-300">Registration Clearance Verified</span>
                    Your hall ticket has been successfully generated and digitally signed.
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Document Status</span>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block">Digitally Certified PDF (Ready)</span>
                    <span className="text-[10px] text-slate-450 dark:text-slate-450 font-semibold block">Signed by: Controller of Examinations</span>
                  </div>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
                  >
                    <Download size={14} />
                    Download Official Hall Ticket (PDF)
                  </button>
                </div>
              </div>
            ) : ticket.status === 'Pending Fees' ? (
              /* Pending Fees State */
              <div className="space-y-4">
                <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-850 dark:text-amber-400 border border-amber-250/55 dark:border-amber-900/40 p-4 rounded-xl flex items-start gap-3">
                  <Lock size={20} className="text-amber-600 dark:text-amber-450 shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold leading-relaxed flex-1">
                    <span className="font-extrabold block text-amber-850 dark:text-amber-300">Hall Ticket Blocked</span>
                    Outstanding Examination Fees. Please clear all dues to generate your hall ticket.
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('My Fees')}
                    className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
                  >
                    Go to My Fees
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              /* Blocked (Low Attendance) State */
              <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-705 dark:text-rose-450 border border-rose-250/50 dark:border-rose-900/40 p-5 rounded-xl flex items-start gap-3">
                <Lock size={20} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs font-semibold leading-relaxed">
                  <span className="font-extrabold block text-rose-850 dark:text-rose-350">Hall Ticket Withheld</span>
                  Attendance below mandatory 75% threshold. Please contact the HOD immediately.
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
