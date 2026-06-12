const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.tsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('./src');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Backgrounds
  content = content.replace(/dark:bg-slate-950/g, 'dark:bg-gray-900');
  
  // A lot of dark:bg-slate-900 is used for containers/cards in this app, sometimes base.
  // The user says base is #111827 (gray-900), containers are #1F2937 (gray-800).
  // Usually bg-slate-50 is paired with dark:bg-slate-900 or 950 for base.
  content = content.replace(/bg-slate-50 dark:bg-slate-950/g, 'bg-slate-50 dark:bg-gray-900');
  content = content.replace(/bg-slate-50 dark:bg-slate-900/g, 'bg-slate-50 dark:bg-gray-900');
  content = content.replace(/bg-white dark:bg-slate-900/g, 'bg-white dark:bg-gray-800');
  content = content.replace(/bg-white dark:bg-slate-800/g, 'bg-white dark:bg-gray-800');
  content = content.replace(/dark:bg-slate-900\/60/g, 'dark:bg-gray-900\/60');
  content = content.replace(/dark:bg-slate-800\/50/g, 'dark:bg-gray-800\/50');
  content = content.replace(/dark:bg-slate-800/g, 'dark:bg-gray-800');
  
  // Borders
  content = content.replace(/dark:border-slate-800/g, 'dark:border-transparent');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-transparent');
  content = content.replace(/dark:border-slate-600/g, 'dark:border-transparent');

  // Text
  content = content.replace(/dark:text-slate-400/g, 'dark:text-gray-400');
  content = content.replace(/dark:text-slate-300/g, 'dark:text-gray-300');
  content = content.replace(/dark:text-slate-50/g, 'dark:text-white');
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
});
