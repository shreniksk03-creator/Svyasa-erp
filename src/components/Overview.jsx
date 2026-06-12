import React, { useState, useEffect } from 'react';
import { BookOpen, CheckSquare, Clock, AlertTriangle, Calendar as CalendarIcon, MapPin } from 'lucide-react';
import BroadcastAnnouncement from './BroadcastAnnouncement';

export default function Overview() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  const schedule = [
    { id: 1, name: '10-A Science', time: '09:00 AM', room: 'Room 302', startHour: 9, startMinute: 0, endHour: 10, endMinute: 30 },
    { id: 2, name: '10-B Mathematics', time: '11:30 AM', room: 'Room 305', startHour: 11, startMinute: 30, endHour: 13, endMinute: 0 },
    { id: 3, name: '9-C Physics', time: '02:00 PM', room: 'Lab 2', startHour: 14, startMinute: 0, endHour: 15, endMinute: 30 },
  ];

  const currentH = currentTime.getHours();
  const currentM = currentTime.getMinutes();
  const currentTotalMins = currentH * 60 + currentM;

  const getStatus = (startH, startM, endH, endM) => {
    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;
    if (currentTotalMins >= startTotal && currentTotalMins <= endTotal) return 'active';
    if (currentTotalMins < startTotal) return 'upcoming';
    return 'past';
  };

  let highlightIndex = -1;
  for (let i = 0; i < schedule.length; i++) {
    const status = getStatus(schedule[i].startHour, schedule[i].startMinute, schedule[i].endHour, schedule[i].endMinute);
    if (status === 'active') {
      highlightIndex = i;
      break;
    } else if (status === 'upcoming' && highlightIndex === -1) {
      highlightIndex = i;
    }
  }

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full">
      <div className="mb-lg">
        <h2 className="font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white">Teacher Command Center</h2>
        <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">Welcome to your daily overview.</p>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-lg">
        <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
              <BookOpen size={20} />
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Total Classes Today</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white mt-2">4</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg">
              <CheckSquare size={20} />
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Pending Attendance</span>
          </div>
          <div className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white mt-2">2</div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-slate-100 dark:border-transparent rounded-xl p-6 shadow-sm flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-green-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Clock size={20} />
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Next Class</span>
          </div>
          <div className="text-xl font-extrabold tracking-tight text-slate-800 dark:text-white mt-2">10-B Mathematics</div>
          <div className="text-sm text-slate-500 dark:text-gray-400">11:30 AM</div>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
        {/* Left Column: Schedule */}
        <div className="bg-white border border-slate-200 dark:bg-gray-800 dark:border-transparent rounded-xl p-md shadow-sm">
          <h3 className="font-headline-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <CalendarIcon size={20} className="text-primary" />
            Today's Schedule
          </h3>
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
            {schedule.map((cls, idx) => {
              const isHighlighted = idx === highlightIndex;
              return (
                <div key={cls.id} className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group ${isHighlighted ? 'is-active' : ''}`}>
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-transparent shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${isHighlighted ? 'bg-primary text-white' : 'bg-slate-300 dark:bg-slate-600'}`}>
                    {isHighlighted && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                  </div>
                  <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl shadow-sm transition-colors border ${
                    isHighlighted 
                      ? 'bg-blue-50 dark:bg-slate-900 border-l-4 border-l-blue-600 border-t-slate-200 border-r-slate-200 border-b-slate-200 dark:border-t-slate-700 dark:border-r-slate-700 dark:border-b-slate-700 dark:border-l-primary' 
                      : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-transparent'
                  }`}>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-slate-900 dark:text-white">{cls.name}</h4>
                      <span className={`text-xs font-semibold ${isHighlighted ? 'text-blue-600 dark:text-primary' : 'text-slate-500 dark:text-gray-400'}`}>{cls.time}</span>
                    </div>
                    <div className={`text-sm flex items-center gap-1 ${isHighlighted ? 'text-blue-600 dark:text-gray-300' : 'text-slate-500 dark:text-gray-400'}`}>
                      <MapPin size={14} /> {cls.room}
                    </div>
                    {isHighlighted && (
                      <div className="mt-2 text-xs font-bold text-blue-600 dark:text-primary uppercase tracking-wider">
                        {getStatus(cls.startHour, cls.startMinute, cls.endHour, cls.endMinute) === 'active' ? '● In Progress' : '● Next Up'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-lg h-fit">
          {/* Alerts */}
          <div className="bg-white border border-slate-200 dark:bg-gray-800 dark:border-transparent rounded-xl p-md shadow-sm">
          <h3 className="font-headline-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-orange-500" />
            Action Alerts
          </h3>
          <div className="flex flex-col gap-3">
            <div className="bg-orange-50 dark:bg-orange-900/10 border-l-4 border-orange-500 p-4 rounded-r-lg">
              <h4 className="font-semibold text-orange-800 dark:text-orange-300 text-sm">Low Attendance Alert</h4>
              <p className="text-sm text-orange-700 dark:text-orange-400 mt-1">
                Student Aaron Patel dropped below 75% attendance in Computer Networks.
              </p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/10 border-l-4 border-blue-500 p-4 rounded-r-lg">
              <h4 className="font-semibold text-slate-500 dark:text-blue-300 text-sm">Assignment Grading</h4>
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                15 submissions pending review for Mid-term Project.
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700/30 border-l-4 border-slate-400 dark:border-slate-500 p-4 rounded-r-lg">
              <h4 className="font-semibold text-slate-800 dark:text-gray-300 text-sm">Staff Meeting</h4>
              <p className="text-sm text-slate-700 dark:text-gray-400 mt-1">
                Department meeting rescheduled to Friday, 3:00 PM.
              </p>
            </div>
          </div>
        </div>
        
        <BroadcastAnnouncement />
      </div>
    </div>
  </div>
  );
}
