import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  HelpCircle, 
  CheckCircle, 
  Clock, 
  User, 
  ChevronRight, 
  RefreshCw,
  Plus,
  ArrowLeft
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';



export default function AcademicChat({ profile }) {
  const [qaList, setQaList] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQa, setSelectedQa] = useState(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [doubtText, setDoubtText] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  const fetchQa = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      // 1. Fetch instructors
      const { data: teachersData } = await supabase.from('profiles').select('*').eq('role', 'teacher');
      setInstructors(teachersData || []);
      if (teachersData?.length > 0) {
        setSelectedTeacherId(prev => prev || teachersData[0].id);
      }

      // 2. Fetch QA
      const studentId = profile?.id;
      if (!studentId) return;

      const { data: qaData, error } = await supabase
        .from('academic_qa')
        .select('*, profiles:teacher_id(full_name, branch)')
        .eq('student_id', studentId);
        
      if (error) throw error;

      const mappedQa = (qaData || []).map(item => {
        let subjectStr = item.profiles?.full_name || 'Assigned Professor';
        let doubtStr = item.question_text;
        
        if (doubtStr.startsWith('[')) {
          const endIdx = doubtStr.indexOf(']');
          if (endIdx !== -1) {
            subjectStr = doubtStr.substring(1, endIdx);
            doubtStr = doubtStr.substring(endIdx + 1).trim();
          }
        } else if (item.profiles?.full_name) {
          subjectStr = `${item.profiles.branch || 'General'} - ${item.profiles.full_name}`;
        }
        
        return {
          id: `${item.student_id}-${item.teacher_id}-${item.question_text.substring(0, 20)}`,
          student_id: item.student_id,
          teacher_id: item.teacher_id,
          student_name: profile?.full_name || 'Active Student',
          student_usn: profile?.usn || '',
          subject: subjectStr,
          doubt: doubtStr,
          answer: item.answer_text,
          is_read: item.is_read,
          created_at: new Date().toISOString(),
          answered_at: item.answer_text ? new Date().toISOString() : null,
          raw_question: item.question_text
        };
      });

      // Show most recent logically
      mappedQa.reverse();
      setQaList(mappedQa);
      
      setSelectedQa(prev => {
        if (!prev && mappedQa.length > 0) {
          return mappedQa[0];
        }
        return prev;
      });

    } catch (err) {
      console.warn("Failed to load Q&A from Supabase:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile?.id) return;
    
    fetchQa(true);
    
    const interval = setInterval(() => {
      fetchQa(false);
    }, 5000);

    return () => clearInterval(interval);
  }, [profile?.id]);

  const handleSelectQa = async (qa) => {
    setSelectedQa(qa);
    if (qa.answer && !qa.is_read) {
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

  const handleSendDoubt = async (e) => {
    e.preventDefault();
    if (!selectedTeacherId) {
      return toast.error("Please select a faculty member.");
    }
    if (!doubtText.trim()) {
      return toast.error("Question cannot be empty.");
    }
    if (!profile?.id) return;

    const teacher = instructors.find(t => t.id === selectedTeacherId);
    const subjectName = teacher ? `${teacher.branch || 'General'} - ${teacher.full_name}` : 'General';
    const fullQuestionText = `[${subjectName}] ${doubtText}`;

    const newDoubt = {
      student_id: profile.id,
      teacher_id: selectedTeacherId,
      question_text: fullQuestionText,
      answer_text: null,
      is_read: false
    };

    try {
      const { error } = await supabase
        .from('academic_qa')
        .insert([newDoubt]);
        
      if (error) throw error;
      
      toast.success('🚀 Doubt successfully dispatched to Instructor!');
      setDoubtText('');
      setIsComposing(false);
      fetchQa();
    } catch (err) {
      console.error("Supabase Error:", err.message);
      toast.error(err.message || 'Failed to dispatch doubt.');
    }
  };

  return (
    <div className="flex-1 overflow-hidden pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full h-[calc(100vh-20px)] flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight dark:text-white flex items-center gap-2">
            <MessageSquare size={24} className="text-blue-600 dark:text-blue-400" />
            Academic Doubt Portal
          </h2>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Direct interactive communication channel with your classroom instructors.</p>
        </div>

        <button
          onClick={() => setIsComposing(!isComposing)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2.5 font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-sm focus:outline-none"
        >
          {isComposing ? (
            <>
              <ArrowLeft size={16} />
              View Threads
            </>
          ) : (
            <>
              <Plus size={16} />
              Ask a Doubt
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex-grow flex flex-col justify-center items-center gap-4">
          <RefreshCw className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
          <div className="text-slate-500 font-semibold">Loading your academic threads...</div>
        </div>
      ) : isComposing ? (
        /* composer block */
        <div className="flex-grow overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-transparent p-6 shadow-sm max-w-3xl mx-auto w-full space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ask an Academic Doubt</h3>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Compose your query and select the relevant faculty member to reply.</p>
          </div>

          <form onSubmit={handleSendDoubt} className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider dark:text-gray-500">Select Subject & Instructor</label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-transparent rounded-xl px-4 py-3 font-semibold text-sm text-slate-700 dark:text-slate-250 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer w-full"
              >
                {instructors.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.full_name} ({teacher.branch || teacher.department || 'Faculty'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider dark:text-gray-500">Your Question / Doubt Details</label>
                <span className="text-xs text-slate-400 font-semibold">{doubtText.length} / 500</span>
              </div>
              <textarea
                value={doubtText}
                onChange={(e) => setDoubtText(e.target.value.substring(0, 500))}
                placeholder="Be descriptive! Provide code examples, book sections, or formula particulars so the teacher can answer accurately..."
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-transparent rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all h-44 resize-none w-full outline-none"
                required
              />
            </div>

            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                className="flex-1 py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!doubtText.trim()}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={16} />
                Send Academic Doubt
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Q&A Interactive workspace */
        <div className="flex-grow flex border border-slate-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-800 overflow-hidden shadow-sm h-full max-h-[calc(100vh-190px)]">
          {/* Left doubt navigation queue */}
          <div className="w-full md:w-80 border-r border-slate-150 dark:border-gray-700 flex flex-col bg-slate-50/50 dark:bg-gray-800/40 shrink-0">
            <div className="p-4 border-b border-slate-150 dark:border-gray-700 shrink-0">
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-350 uppercase tracking-wider">Your Doubt History</h3>
            </div>
            
            <div className="flex-grow overflow-y-auto divide-y divide-slate-100 dark:divide-gray-700/50">
              {qaList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
                  <HelpCircle size={32} className="opacity-40" />
                  <p className="font-semibold">No questions posted yet.</p>
                  <p className="text-xs">Click "Ask a Doubt" to compose your first query!</p>
                </div>
              ) : (
                qaList.map((qa) => {
                  const active = selectedQa?.id === qa.id;
                  const isResolved = qa.answer !== null;
                  
                  return (
                    <button
                      key={qa.id}
                      onClick={() => handleSelectQa(qa)}
                      className={`w-full text-left p-4 transition-all flex flex-col gap-2 border-l-4 ${active ? 'bg-white dark:bg-gray-700 border-blue-600' : 'hover:bg-slate-50 dark:hover:bg-gray-750/30 border-transparent'}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                          {qa.subject.split('-')[0].trim()}
                        </span>
                        
                        {isResolved ? (
                          <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200/20 whitespace-nowrap">
                            Resolved
                          </span>
                        ) : (
                          <span className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200/20 whitespace-nowrap animate-pulse">
                            Pending
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-1">
                        {qa.doubt}
                      </p>
                      
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                        <Clock size={11} />
                        <span>{new Date(qa.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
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
              <div className="p-6 md:p-8 flex flex-col gap-6">
                {/* Doubt subject title bar */}
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                  <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {selectedQa.subject.split('-')[0].trim()}
                  </span>
                  <h3 className="text-sm font-bold text-slate-400 dark:text-gray-500 mt-2.5">
                    Instructor Assigned: <span className="text-slate-700 dark:text-slate-350">{selectedQa.subject.split('-')[1]?.trim() || 'Assigned Professor'}</span>
                  </h3>
                </div>

                {/* Student Question Card */}
                <div className="bg-slate-50 dark:bg-gray-800 border border-slate-150 dark:border-transparent rounded-2xl p-5 relative space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center font-bold text-xs text-slate-700 dark:text-gray-200 shrink-0">
                      {selectedQa.student_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selectedQa.student_name}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold">{selectedQa.student_usn} • {new Date(selectedQa.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-800 dark:text-slate-150 leading-relaxed font-medium whitespace-pre-wrap">
                    {selectedQa.doubt}
                  </p>
                </div>

                {/* Instructor Answer Card */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Instructor Response</h4>
                  
                  {selectedQa.answer ? (
                    <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 rounded-2xl p-5 space-y-4 shadow-[0_4px_15px_-4px_rgba(6,81,237,0.02)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0">
                            PF
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                              {selectedQa.subject.split('-')[1]?.trim() || 'Professor'}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-semibold">
                              Verified Faculty Response • {new Date(selectedQa.answered_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>

                        <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200/20 flex items-center gap-1">
                          <CheckCircle size={12} />
                          Resolved
                        </span>
                      </div>

                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-medium border-t border-slate-100 dark:border-slate-800 pt-3">
                        {selectedQa.answer}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-transparent rounded-2xl p-8 text-center text-slate-500 flex flex-col items-center gap-4 py-12">
                      <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-2 animate-bounce">
                        <Clock size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white text-base">Awaiting Instructor Response</h4>
                        <p className="text-sm text-slate-400 dark:text-gray-500 mt-1 max-w-sm mx-auto">
                          Your query has been dispatched successfully and is placed in the assigned professor's priority inbox queue. You will see their feedback here instantly.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-grow flex flex-col justify-center items-center text-center p-8 text-slate-400 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-gray-800 text-slate-400 dark:text-gray-500 rounded-full">
                  <MessageSquare size={48} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-700 dark:text-slate-350">Academic Doubt Resolution</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                    Select a thread from the history column to review doubt files, or ask a new doubt.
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
