const fs = require('fs');
const path = require('path');

const files = [
  'src/components/StudentDashboard.jsx',
  'src/components/Dashboard.jsx',
  'src/components/Attendance.jsx',
  'src/components/Marks.jsx',
  'src/components/Overview.jsx'
].map(f => path.join(__dirname, f));

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  
  let content = fs.readFileSync(file, 'utf8');

  // Task 1: Overhaul Card & Container Depth
  content = content.replace(/shadow-sm border border-slate-200 dark:border-transparent/g, 'border border-slate-100 dark:border-gray-800 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none');
  content = content.replace(/border border-slate-200 dark:bg-gray-800 dark:border-transparent rounded-xl p-md flex flex-col justify-center shadow-sm/g, 'border border-slate-100 dark:bg-gray-800 dark:border-gray-800 rounded-xl p-md flex flex-col justify-center shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] dark:shadow-none');

  // Task 2: Refine Typography Hierarchy
  content = content.replace(/text-4xl font-bold/g, 'text-3xl font-extrabold tracking-tight');
  content = content.replace(/text-xs font-bold tracking-wider text-slate-500 uppercase/g, 'text-xs font-bold tracking-wider text-slate-400 dark:text-gray-500 uppercase');
  content = content.replace(/text-3xl font-bold tracking-tight text-slate-900/g, 'text-2xl font-bold text-slate-900 tracking-tight');

  // Task 3: Soften Status Colors & Progress Bars
  content = content.replace(/bg-green-500/g, 'bg-emerald-500 rounded-full'); // Assuming mostly used in progress bars. If used in svgs, we'll see.
  content = content.replace(/text-green-600/g, 'text-emerald-600');
  content = content.replace(/text-green-400/g, 'text-emerald-400');
  content = content.replace(/bg-green-100 text-green-800 dark:bg-green-900\/30 dark:text-green-400/g, 'bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50');
  content = content.replace(/bg-blue-100 text-green-800 dark:bg-green-900\/30 dark:text-green-400/g, 'bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50'); // For Marks.jsx O grade
  content = content.replace(/bg-blue-100 text-green-600 dark:bg-green-900\/30 dark:text-green-400/g, 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'); // Attendance badge

  content = content.replace(/bg-red-500/g, 'bg-rose-500 rounded-full');
  content = content.replace(/bg-orange-500/g, 'bg-rose-500 rounded-full'); // Often used as warning
  content = content.replace(/text-red-600/g, 'text-rose-600');
  content = content.replace(/text-red-400/g, 'text-rose-400');
  content = content.replace(/bg-red-100 text-red-800 dark:bg-red-900\/30 dark:text-red-400/g, 'bg-rose-50 text-rose-700 border border-rose-100 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800/50');
  content = content.replace(/bg-red-100 text-red-600 dark:bg-red-900\/30 dark:text-red-400/g, 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'); // Absence badge

  // Fix up any double rounded-fulls
  content = content.replace(/rounded-full rounded-full/g, 'rounded-full');

  // Task 4: Polish the Tables
  content = content.replace(/hover:bg-slate-50 dark:hover:bg-slate-800\/50 transition-colors/g, 'hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors duration-150');
  content = content.replace(/bg-slate-50 dark:bg-gray-900\/50 border-b border-slate-200 dark:border-transparent text-xs uppercase tracking-wider text-slate-500 dark:text-gray-400 font-bold/g, 'bg-slate-50/50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider');
  content = content.replace(/bg-slate-50 dark:bg-gray-800 border-b border-slate-200 dark:border-transparent text-xs uppercase tracking-wider text-slate-500 dark:text-gray-400 font-bold/g, 'bg-slate-50/50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent text-xs font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider');
  
  // Student Names update
  content = content.replace(/text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap/g, 'text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap');

  fs.writeFileSync(file, content);
});

console.log("Refactoring complete");
