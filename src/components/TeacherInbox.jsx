import React, { useState, useEffect } from 'react';
import { 
  Inbox, 
  Send, 
  User, 
  Clock, 
  CheckCircle, 
  HelpCircle, 
  RefreshCw, 
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

export default function TeacherInbox({ profile }) {
  const [qaList, setQaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQa, setSelectedQa] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [activeTab, setActiveTab] = useState('unanswered');

  const fetchInbox = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      if (!profile?.id) return;
      
      const { data, error } = await supabase
        .from('academic_qa')
        .select('*, profiles:student_id(full_name, branch, usn)')
        .eq('teacher_id', profile.id);
        
      if (error) throw error;
      
      const mappedQa = (data || []).map(item => {
        let subjectStr = 'General';
        let doubtStr = item.question_text;
        
        if (doubtStr.startsWith('[')) {
          const endIdx = doubtStr.indexOf(']');
          if (endIdx !== -1) {
            subjectStr = doubtStr.substring(1, endIdx);
            doubtStr = doubtStr.substring(endIdx + 1).trim();
          }
        }
        
        return {
          id: `${item.student_id}-${item.teacher_id}-${item.question_text.substring(0, 20)}`,
          raw_question: item.question_text,
          student_id: item.student_id,
          teacher_id: item.teacher_id,
          student_name: item.profiles?.full_name || 'Student',
          student_usn: item.profiles?.usn || '',
          branch: item.profiles?.branch || 'B.Tech CSE',
          subject: subjectStr,
          doubt: doubtStr,
          answer: item.answer_text,
          is_read: item.is_read,
          created_at: new Date().toISOString(),
          answered_at: item.answer_text ? new Date().toISOString() : null
        };
      });

      mappedQa.reverse();
      setQaList(mappedQa);
      
      setQaList(prev => {
        const currentFiltered = mappedQa.filter(item => 
          activeTab === 'unanswered' ? item.answer === null : item.answer !== null
        );
        if (!selectedQa && currentFiltered.length > 0) {
          setSelectedQa(currentFiltered[0]);
        }
        return mappedQa;
      });

    } catch (err) {
      console.warn("Failed to load Q&A from database:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInbox(true);
    const interval = setInterval(() => {
      fetchInbox(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [profile?.id, activeTab]);

  const handleSelectQa = async (qa) => {
    setSelectedQa(qa);
    if (!qa.is_read && !qa.answer) {
      try {
        await supabase.from('academic_qa')
          .update({ is_read: true })
          .eq('student_id', qa.student_id)
          .eq('teacher_id', qa.teacher_id)
          .eq('question_text', qa.raw_question);
          
        setQaList(prev => prev.map(item => item.id === qa.id ? { ...item, is_read: true } : item));
      } catch (err) {
        console.error('Failed to mark read', err);
      }
    }
  };

  // Update selected Q&A item selection when toggling filters
  useEffect(() => {
    const currentFiltered = qaList.filter(item => 
      activeTab === 'unanswered' ? item.answer === null : item.answer !== null
    );
    if (currentFiltered.length > 0) {
      setSelectedQa(currentFiltered[0]);
    } else {
      setSelectedQa(null);
    }
  }, [activeTab, qaList]);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedQa) return;

    try {
      const { error } = await supabase
        .from('academic_qa')
        .update({
          answer_text: replyText,
          is_read: false
        })
        .eq('student_id', selectedQa.student_id)
        .eq('teacher_id', selectedQa.teacher_id)
        .eq('question_text', selectedQa.raw_question);
        
      if (error) throw error;

      toast.success("✍️ Direct response successfully dispatched to Student's portal!");
      setReplyText('');
      fetchInbox();
    } catch (err) {
      console.warn("DB reply update failed:", err);
      toast.error("Failed to send reply.");
    }
  };

  const unansweredDoubts = qaList.filter(item => item.answer === null);
  const answeredDoubts = qaList.filter(item => item.answer !== null);
  const currentList = activeTab === 'unanswered' ? unansweredDoubts : answeredDoubts;

  return (
    <div className="flex-1 overflow-hidden pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full h-[calc(100vh-20px)] flex flex-col gap-6">
      {/* Top Header */}
      <div className="shrink-0">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight dark:text-white flex items-center gap-2">
          <Inbox size={24} className="text-blue-600 dark:text-blue-400" />
          Academic Q&A Inbox
        </h2>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Review student academic doubts, research problem statements, and send clarifications.</p>
      </div>

      {loading ? (
        <div className="flex-grow flex flex-col justify-center items-center gap-4">
          <RefreshCw className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
          <div className="text-slate-500 font-semibold">Retrieving Doubt Ledger Queue...</div>
        </div>
      ) : (
        /* Inbox grid workspace */
        <div className="flex-grow flex border border-slate-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-800 overflow-hidden shadow-sm h-full max-h-[calc(100vh-190px)]">
          
          {/* Left doubt navigation queue */}
          <div className="w-full md:w-80 border-r border-slate-150 dark:border-gray-700 flex flex-col bg-slate-50/50 dark:bg-gray-800/40 shrink-0">
            {/* Tab selection switches */}
            <div className="grid grid-cols-2 p-2 bg-slate-100/50 dark:bg-gray-900/40 border-b border-slate-150 dark:border-gray-700 shrink-0 gap-1">
              <button
                onClick={() => setActiveTab('unanswered')}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'unanswered' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700'}`}
              >
                Unanswered
                {unansweredDoubts.length > 0 && (
                  <span className="bg-amber-500 text-white rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-black animate-pulse">
                    {unansweredDoubts.length}
                  </span>
                )}
              </button>
              
              <button
                onClick={() => setActiveTab('answered')}
                className={`py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === 'answered' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700'}`}
              >
                Archives
                {answeredDoubts.length > 0 && (
                  <span className="bg-slate-200 dark:bg-gray-600 text-slate-700 dark:text-gray-300 rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-black">
                    {answeredDoubts.length}
                  </span>
                )}
              </button>
            </div>
            
            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 dark:divide-gray-700/50">
              {currentList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
                  <Inbox size={32} className="opacity-40" />
                  <p className="font-semibold">Queue clean!</p>
                  <p className="text-xs">No questions inside this category.</p>
                </div>
              ) : (
                currentList.map((qa) => {
                  const active = selectedQa?.id === qa.id;
                  
                  return (
                    <button
                      key={qa.id}
                      onClick={() => handleSelectQa(qa)}
                      className={`w-full text-left p-4 transition-all flex flex-col gap-2 border-l-4 ${active ? 'bg-white dark:bg-gray-700 border-blue-600' : 'hover:bg-slate-50 dark:hover:bg-gray-750/30 border-transparent'}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-450 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                          {qa.subject.split('-')[0].trim()}
                        </span>
                        
                        <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
                          {new Date(qa.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      
                      <p className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-1">
                        {qa.doubt}
                      </p>
                      
                      <div className="flex items-center gap-2 text-[10px] text-slate-450 font-bold dark:text-slate-400">
                        <span className="text-slate-700 dark:text-slate-350">{qa.profiles?.full_name || qa.student_name}</span>
                        <span className="text-slate-350 dark:text-slate-500">•</span>
                        <span>{qa.profiles?.branch || 'B.Tech CSE'}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right dialog thread workspace */}
          <div className="hidden md:flex flex-grow flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            {selectedQa ? (
              <div className="p-6 md:p-8 flex flex-col gap-6 h-full justify-between">
                
                {/* Doubt subject title bar & Student Card */}
                <div className="space-y-4">
                  <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        {selectedQa.subject}
                      </span>
                      <h3 className="text-[11px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mt-3">
                        Student Query
                      </h3>
                    </div>
                    {selectedQa.answer && (
                      <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200/20 flex items-center gap-1">
                        <CheckCircle size={12} />
                        Answered
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-50 dark:bg-gray-800 border border-slate-150 dark:border-transparent rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center font-bold text-xs text-slate-700 dark:text-gray-200 shrink-0">
                        {(selectedQa.profiles?.full_name || selectedQa.student_name).split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedQa.profiles?.full_name || selectedQa.student_name}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold">{selectedQa.profiles?.branch || 'B.Tech CSE'} • {selectedQa.profiles?.roll_number || selectedQa.student_usn} • {new Date(selectedQa.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-800 dark:text-slate-150 leading-relaxed font-medium whitespace-pre-wrap">
                      {selectedQa.doubt}
                    </p>
                  </div>
                </div>

                {/* Faculty response dispatch composer */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6">
                  {selectedQa.answer ? (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Sent Response</h4>
                      <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 rounded-2xl p-5 space-y-3">
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-medium">
                          {selectedQa.answer}
                        </p>
                        <p className="text-[10px] text-slate-400 font-semibold text-right">
                          Answered on: {new Date(selectedQa.answered_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSendReply} className="space-y-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Compose Explanation Response</label>
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Provide a clear, detailed conceptual doubt explanation to the student. Supporting formulas, derivations, or step-by-step guides are highly recommended..."
                          className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-transparent rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all h-36 resize-none w-full outline-none"
                          required
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={!replyText.trim()}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send size={15} />
                        Dispatch Reply Explanation
                      </button>
                    </form>
                  )}
                </div>

              </div>
            ) : (
              <div className="flex-grow flex flex-col justify-center items-center text-center p-8 text-slate-400 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-gray-800 text-slate-400 dark:text-gray-500 rounded-full">
                  <MessageSquare size={48} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-700 dark:text-slate-350">Doubt Resolution Center</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                    Select a student query from the unanswered or archival category lists to begin draft response.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
