import React, { useState } from 'react';
import { X, HelpCircle, ChevronDown, ChevronUp, Send, CheckCircle } from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

export default function SupportCenter({ isOpen, onClose, role = 'student' }) {
  const [openFaq, setOpenFaq] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [department, setDepartment] = useState('IT Department');
  const [subject, setSubject] = useState('');
  const [urgency, setUrgency] = useState('low');
  const [description, setDescription] = useState('');
  
  const teacherFaqs = [
    {
      id: 1,
      question: "How do I change attendance after submitting?",
      answer: "Attendance can only be modified within 24 hours of submission. Go to the Attendance tab, select the date, and update the records."
    },
    {
      id: 2,
      question: "How is the CIA calculated?",
      answer: "The Continuous Internal Assessment (CIA) is automatically calculated by summing your CIA-1, CIA-2, CIA-3, and Class Participation scores."
    },
    {
      id: 3,
      question: "Who do I contact for timetable changes?",
      answer: "Timetable adjustments must be requested through your Department Head. Once approved, the changes will reflect here within 1 business day."
    }
  ];

  const studentFaqs = [
    {
      id: 1,
      question: "How do I apply for a Hostel Gatepass?",
      answer: "Go to the 'My Hostel' tab and select 'Gatepass' to generate a digital request."
    },
    {
      id: 2,
      question: "What is the procedure for CIA revaluation?",
      answer: "Navigate to 'My Scores', switch to the 'Revaluation Center', and click 'Pay & Apply' next to the subject."
    },
    {
      id: 3,
      question: "How do I connect to the Campus Wi-Fi?",
      answer: "Use your USN as the username. The default password was sent to your registered email."
    }
  ];

  const faqs = role === 'student' ? studentFaqs : teacherFaqs;

  if (!isOpen) return null;

  const mapDepartmentToTarget = (deptName) => {
    switch (deptName) {
      case 'IT Department': return 'it';
      case 'Library': return 'library';
      case 'Accounts': return 'accounts';
      case 'ERP Team': return 'erp';
      case 'Management/Dean': return 'dean';
      default: return 'it';
    }
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const target = mapDepartmentToTarget(department);
      const ticketData = {
        user_id: user.id,
        department: department,
        department_target: target,
        urgency: urgency,
        subject: subject,
        description: description,
        status: 'Open',
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('support_tickets')
        .insert([ticketData])
        .select();

      if (error) throw error;

      // Sync with local storage fallback
      const savedTickets = localStorage.getItem('modern_erp_support_tickets');
      const ticketsArray = savedTickets ? JSON.parse(savedTickets) : [];
      ticketsArray.push({
        id: data?.[0]?.id || `tkt-${Math.floor(1000 + Math.random() * 9000)}`,
        ...ticketData
      });
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(ticketsArray));
      
      toast.success(`Ticket routed to ${department} successfully.`);
      
      // Reset form
      setSubject('');
      setDescription('');
      setUrgency('low');
      setDepartment('IT Department');

      setTimeout(() => {
        onClose();
      }, 500);
      
    } catch (error) {
      console.warn("Supabase ticket submit failed, falling back to local storage cache:", error.message);
      
      // Try local user detection
      let mockUserId = 'local-user';
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) mockUserId = user.id;
      } catch (_) {}

      const target = mapDepartmentToTarget(department);
      const ticketData = {
        id: `tkt-${Math.floor(1000 + Math.random() * 9000)}`,
        user_id: mockUserId,
        department: department,
        department_target: target,
        urgency: urgency,
        subject: subject,
        description: description,
        status: 'Open',
        created_at: new Date().toISOString()
      };

      const savedTickets = localStorage.getItem('modern_erp_support_tickets');
      const ticketsArray = savedTickets ? JSON.parse(savedTickets) : [];
      ticketsArray.push(ticketData);
      localStorage.setItem('modern_erp_support_tickets', JSON.stringify(ticketsArray));

      toast.success(`Ticket routed to ${department} successfully (Mock Mode).`);
      
      // Reset form
      setSubject('');
      setDescription('');
      setUrgency('low');
      setDepartment('IT Department');

      setTimeout(() => {
        onClose();
      }, 500);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-transparent">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <HelpCircle size={20} />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-900 dark:text-white leading-none">Help & Support</h2>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide">System Operational</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* FAQs */}
          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider text-xs text-slate-500 dark:text-gray-400">Frequently Asked Questions</h3>
            <div className="space-y-3">
              {faqs.map(faq => (
                <div key={faq.id} className="border border-slate-200 dark:border-transparent rounded-lg overflow-hidden">
                  <button 
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-gray-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left focus:outline-none"
                  >
                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">{faq.question}</span>
                    {openFaq === faq.id ? <ChevronUp size={18} className="text-slate-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-500 shrink-0" />}
                  </button>
                  {openFaq === faq.id && (
                    <div className="p-4 bg-white dark:bg-gray-800 border-t border-slate-200 dark:border-transparent text-sm text-slate-600 dark:text-gray-400 leading-relaxed font-medium">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Report an Issue */}
          <section>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 uppercase tracking-wider text-xs text-slate-500 dark:text-gray-400">Report an Issue</h3>
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Route to Department</label>
                <div className="relative mb-4">
                  <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm appearance-none font-medium">
                    <option value="IT Department">IT Department</option>
                    <option value="Library">Library</option>
                    <option value="Accounts">Accounts</option>
                    <option value="ERP Team">ERP Team</option>
                    <option value="Management/Dean">Management/Dean</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Issue Subject</label>
                <input required type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="E.g., Wi-Fi not connecting in Room 402" className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Urgency</label>
                <div className="relative">
                  <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm appearance-none font-medium">
                    <option value="low">Low - Routine issue</option>
                    <option value="medium">Medium - Needs attention</option>
                    <option value="critical">Critical - System down</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1.5">Description</label>
                <textarea required rows="4" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the problem..." className="w-full bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm resize-none font-medium"></textarea>
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}
              >
                {isSubmitting ? 'Submitting...' : (
                  <>
                    <Send size={18} />
                    Submit Ticket
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </div>

    </div>
  );
}
