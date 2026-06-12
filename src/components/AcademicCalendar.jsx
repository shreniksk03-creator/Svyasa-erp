import React, { useState, useEffect } from 'react';
import { Calendar, AlertCircle, CheckCircle, Clock, MapPin, Tag } from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

export default function AcademicCalendar({ userRole }) {
  const [role, setRole] = useState(userRole || 'student');

  useEffect(() => {
    if (!userRole) {
      const fetchRole = async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
            if (data && data.role) {
              setRole(data.role);
            }
          }
        } catch (err) {
          console.error("Error fetching user role in calendar:", err);
        }
      };
      fetchRole();
    } else {
      setRole(userRole);
    }
  }, [userRole]);
  const DEFAULT_EVENTS = [
    { id: 1, title: "S-VYASA Yoga Fest & International Summit", date: "2026-05-25", type: "Cultural & Academic Event", desc: "Annual summit demonstrating therapeutic applications of yoga, featuring global experts.", time: "09:00 AM - 05:00 PM", venue: "Prashanti Kutiram Campus", badge: "Cultural", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50" },
    { id: 2, title: "Declaration of Sudden Holiday (Academic Break)", date: "2026-05-26", type: "Academic Holiday", desc: "Mid-term recess day announced by the Dean office.", time: "Full Day", venue: "All Departments", badge: "Holiday", color: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border-slate-350 dark:border-slate-850" },
    { id: 3, title: "Continuous Internal Assessment (CIA-2) Review", date: "2026-06-03", type: "Academic Assessment", desc: "Review session and final marks lock-in for theory courses.", time: "10:30 AM - 01:30 PM", venue: "Academic Block Annex", badge: "Assessment", color: "bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900 border-transparent" },
    { id: 4, title: "Final Semester Examination Commencement", date: "2026-06-15", type: "Official Exams", desc: "Theory paper exams for second semester students (B.Tech, M.Sc, Yoga Therapy).", time: "09:30 AM onwards", venue: "Examination Halls A & B", badge: "Official Exams", color: "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50" }
  ];

  const [events, setEvents] = useState(() => {
    const local = localStorage.getItem('modern_erp_academic_calendar');
    return local ? JSON.parse(local) : DEFAULT_EVENTS;
  });

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data, error } = await supabase.from('calendar_events').select('*').order('date', { ascending: true });
        if (error) throw error;
        console.log("Fetched Events:", data);
        if (data && data.length > 0) {
          setEvents(data);
        }
      } catch (err) {
        console.error("Error fetching calendar events:", err);
      }
    };
    fetchEvents();
  }, []);

  const formatDateString = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="flex-1 overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative flex flex-col gap-6">
      <div className="mb-lg flex justify-between items-end flex-wrap gap-4 border-b border-slate-200 dark:border-slate-700/40 pb-6">
        <div>
          <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-blue-600 dark:text-blue-400" size={32} />
            Academic & Administrative Calendar
          </h2>
          <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">
            Display institutional holidays, events, examinations, and departmental audits.
          </p>
        </div>
        {/* Security Check: Administrative controls are conditionally rendered for non-students */}
        {role !== 'student' && (
          <div className="flex gap-2">
            {/* Direct administrative calendar edit tools, file uploads, or deletes will only display here */}
          </div>
        )}
      </div>

      <div className="mt-6 max-w-4xl">
        {/* Events Timeline */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-4">
            Upcoming Institutional Schedule
          </h3>

          <div className="space-y-4">
            {events && events.length > 0 ? events.map((evt) => (
              <div 
                key={evt.id} 
                className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent hover:border-slate-350 dark:hover:border-slate-700 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row gap-4 relative overflow-hidden"
              >
                {/* Event Type Color Strip */}
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600"></div>

                {/* Calendar Date Block */}
                <div className="flex flex-col items-center justify-center shrink-0 w-24 h-24 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-transparent">
                  <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                    {new Date(evt.date).getDate()}
                  </span>
                  <span className="text-xs uppercase font-extrabold tracking-wider text-blue-600 dark:text-blue-400 mt-1">
                    {new Date(evt.date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 mt-0.5">
                    {new Date(evt.date).getFullYear()}
                  </span>
                </div>

                {/* Event Details */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-code-label text-code-label text-slate-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider">{evt.type}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${evt.color}`}>
                      {evt.badge}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    {evt.title}
                  </h4>

                  <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                    {evt.desc}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-xs font-semibold text-slate-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock size={14} className="text-slate-400" />
                      <span>{evt.time}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={14} className="text-slate-400" />
                      <span>{evt.venue}</span>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-500 font-medium">No calendar events available.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
