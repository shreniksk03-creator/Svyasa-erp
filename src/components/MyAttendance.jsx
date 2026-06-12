import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, AlertCircle, XCircle, FileText, Send, Clock } from 'lucide-react';
import StudentLeaveForm from './StudentLeaveForm';
import toast from 'react-hot-toast';

export default function MyAttendance({ profile }) {
  const [activeTab, setActiveTab] = useState('Attendance Record'); // 'Attendance Record', 'Apply Leave', 'Apply Medical Leave'
  const [selectedSemester, setSelectedSemester] = useState('Semester 2');
  const [disputedAbsences, setDisputedAbsences] = useState({});
  const [loaded, setLoaded] = useState(false);

  // Apply Leave form states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveHistory, setLeaveHistory] = useState(() => {
    const saved = localStorage.getItem('modern_erp_personal_leaves');
    return saved ? JSON.parse(saved) : [
      { id: 1, startDate: '2026-04-10', endDate: '2026-04-11', type: 'Casual Leave', reason: 'Family function at hometown', status: 'Approved' }
    ];
  });

  useEffect(() => {
    setLoaded(true);
  }, []);

  const handlePersonalLeaveSubmit = (e) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      toast.error('❌ Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const newLeave = {
        id: Date.now(),
        startDate,
        endDate,
        type: leaveType,
        reason,
        status: 'Pending Approval'
      };

      const updated = [newLeave, ...leaveHistory];
      setLeaveHistory(updated);
      localStorage.setItem('modern_erp_personal_leaves', JSON.stringify(updated));
      
      toast.success('✅ Personal leave application submitted successfully!');
      
      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');
      setIsSubmitting(false);
    }, 1000);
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

  const overallPercentage = 86;

  return (
    <div className="flex-1 overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full flex flex-col gap-6">
      
      {/* Header and Academic Term Select */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight dark:text-white">My Attendance & Leaves</h2>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Track presence logs, check metrics, and request leaves.</p>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase">Academic Term</label>
          <select 
            value={selectedSemester} 
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="bg-white dark:bg-gray-800 border border-slate-300 dark:border-transparent rounded-lg px-4 py-2 font-semibold text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer pr-8"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='currentColor' class='w-4 h-4 text-slate-500'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5' /%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1em 1em' }}
          >
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
          </select>
        </div>
      </div>

      {/* Tabs Menu matching 'My Hostel' tabs */}
      <div className="border-b border-slate-200 dark:border-gray-800">
        <nav className="flex gap-2">
          {['Attendance Record', 'Apply Leave', 'Apply Medical Leave'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 ${
                activeTab === tab 
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' 
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Dynamic Tab Content rendering */}
      {activeTab === 'Attendance Record' && (
        <div className="space-y-8 animate-fade-in">
          {/* Global Metrics Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Card: Overall Health */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none flex flex-col justify-center items-center gap-4">
              <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase self-start">Overall Attendance</h3>
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="8" fill="none" />
                  <circle cx="50" cy="50" r="40" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="8" fill="none" strokeDasharray={`${2 * Math.PI * 40}`} strokeDashoffset={`${2 * Math.PI * 40 * (1 - 0.86)}`} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">{overallPercentage}%</span>
                </div>
              </div>
            </div>
            
            {/* Right Card: Semester Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none flex flex-col justify-center">
              <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-6">Semester Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-gray-400 font-medium">Total Classes Held</span>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">125</span>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-700/50 w-full"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-gray-400 font-medium">Total Attended</span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">108</span>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-700/50 w-full"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600 dark:text-gray-400 font-medium">Total Absences</span>
                  <span className="text-lg font-bold text-slate-700 dark:text-slate-350">17</span>
                </div>
              </div>
            </div>
          </div>

          {/* Subject-Wise Breakdown Grid */}
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Subject Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendanceSubjects.map((sub, idx) => {
                const percent = (sub.attended / sub.total) * 100;
                const barColor = percent >= 75 ? 'bg-emerald-500 rounded-full' : percent >= 70 ? 'bg-amber-500' : 'bg-rose-500 rounded-full';
                const textColor = percent >= 75 ? 'text-emerald-600 dark:text-emerald-400' : percent >= 70 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-450 font-bold';
                return (
                  <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none flex flex-col gap-3 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">{sub.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">{sub.code}</p>
                      </div>
                      <div className={`font-bold ${textColor}`}>
                        {Math.round(percent)}%
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-gray-400 mb-1">
                        <span>Classes Attended</span>
                        <span>{sub.attended} / {sub.total}</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-1000 ${barColor}`} style={{ width: loaded ? `${percent}%` : '0%' }}></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Absence Log */}
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Absence History</h3>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                      <th className="p-4">Date</th>
                      <th className="p-4">Subject</th>
                      <th className="p-4">Session Time</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {recentAbsences.map((absence, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors duration-150">
                        <td className="p-4 text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">{absence.date}</td>
                        <td className="p-4 text-sm text-slate-600 dark:text-gray-300 font-medium">{absence.subject}</td>
                        <td className="p-4 text-sm text-slate-600 dark:text-gray-300 font-medium whitespace-nowrap">{absence.time}</td>
                        <td className="p-4 text-sm whitespace-nowrap">{absence.status}</td>
                        <td className="p-4 text-right whitespace-nowrap">
                          {disputedAbsences[idx] ? (
                            <button disabled className="text-sm font-bold text-amber-600 cursor-not-allowed bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-md">
                              Pending Review
                            </button>
                          ) : (
                            <button 
                              onClick={() => {
                                setDisputedAbsences(prev => ({ ...prev, [idx]: true }));
                                toast.success(`📩 Dispute raised for ${absence.subject} on ${absence.date}. Faculty has been notified.`);
                              }}
                              className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 px-3 py-1 rounded-md transition-colors focus:outline-none"
                            >
                              Dispute
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Apply Leave' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          {/* Apply Leave Form */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-6 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Apply Personal Leave</h3>
              <p className="text-slate-500 dark:text-gray-400 text-xs mt-1">Submit this form for non-medical personal leaves (Casual, Duty, etc.).</p>
            </div>
            
            <form onSubmit={handlePersonalLeaveSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase">Start Date</label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:text-white" 
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase">End Date</label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:text-white" 
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase">Leave Type</label>
                <select 
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:text-white appearance-none cursor-pointer pr-8"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='currentColor' class='w-4 h-4 text-slate-500'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5' /%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1em 1em' }}
                >
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="On Duty Leave">On Duty Leave (Seminar / Sports / Culturals)</option>
                  <option value="Personal Leave">Personal Leave / Family Emergency</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase">Detailed Reason</label>
                <textarea 
                  rows="4" 
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain your reason for leave in detail..." 
                  className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 dark:text-white resize-none"
                  required
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting Request...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Submit Leave Application</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Leave Application History Sidebar */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none flex flex-col gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Leave History</h3>
              <p className="text-slate-500 dark:text-gray-400 text-xs mt-1">Review status of your recent leave submissions.</p>
            </div>
            
            <div className="space-y-4 overflow-y-auto max-h-[350px] pr-1">
              {leaveHistory.map((leave) => (
                <div key={leave.id} className="bg-slate-50 dark:bg-gray-900/30 border border-slate-100 dark:border-gray-800 rounded-lg p-4 flex flex-col gap-2 hover:bg-slate-100/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded">
                      {leave.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                      leave.status === 'Approved' 
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400' 
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 animate-pulse'
                    }`}>
                      {leave.status === 'Approved' ? <CheckCircle size={10} /> : <Clock size={10} />}
                      {leave.status}
                    </span>
                  </div>
                  
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-350">
                    {leave.startDate} to {leave.endDate}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-gray-400 italic font-medium leading-relaxed">
                    "{leave.reason}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Apply Medical Leave' && (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto w-full">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none">
            <div className="mb-6 max-w-2xl">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Medical & Absence Clearance</h3>
              <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                If you missed classes due to hospitalization, medical conditions, or official duty representation, submit your certified records below.
              </p>
            </div>
            
            <StudentLeaveForm profile={profile} />
          </div>
        </div>
      )}

    </div>
  );
}
