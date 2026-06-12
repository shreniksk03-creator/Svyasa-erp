const fs = require('fs');
const path = require('path');

const replacements = {
    "bg-brand-orange": "bg-blue-600",
    "hover:bg-brand-gold": "hover:bg-blue-700",
    "text-brand-orange": "text-blue-600",
    "bg-brand-gold/10": "bg-blue-50",
    "bg-brand-teal/10": "bg-blue-100",
    "bg-brand-teal": "bg-green-500",
    "text-brand-teal": "text-green-600",
    "dark:bg-brand-teal/20": "dark:bg-green-900/30",
    "dark:text-brand-teal": "dark:text-green-400",
    "bg-brand-maroon/10": "bg-red-50",
    "bg-brand-maroon/20": "bg-red-100",
    "text-brand-maroon": "text-red-600", // We replaced red-500, 600, 700 with brand-maroon. Reverting to 600
    "bg-brand-maroon": "bg-red-500",
    "dark:text-brand-maroon": "dark:text-red-400",
    "dark:bg-brand-maroon/20": "dark:bg-red-900/30",
    "border-brand-orange": "border-blue-600",
    "border-brand-gold/50": "border-blue-300",
    "hover:border-brand-gold": "hover:border-blue-700",
    "ring-brand-gold/50": "ring-blue-500/50",
    "ring-brand-orange": "ring-blue-500",
    "focus:border-brand-orange": "focus:border-blue-500",
    "text-brand-dark": "text-slate-500", // we replaced text-slate-500 in sidebar, but also text-blue-800. We'll default to text-slate-500 and fix sidebar if needed.
    "dark:text-brand-gold": "dark:text-blue-400",
    "dark:bg-brand-orange/20": "dark:bg-blue-900/30", // This catches both 30/40
    "dark:bg-brand-orange/10": "dark:bg-blue-900/20",
    "hover:bg-brand-gold/10": "hover:bg-blue-50",
};

const componentsDir = path.join(__dirname, 'src', 'components');
const files = fs.readdirSync(componentsDir).filter(file => file.endsWith('.jsx'));

for (const file of files) {
    const filePath = path.join(componentsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    
    let newContent = content;
    
    // Sort keys by length descending to replace larger matches first
    const keys = Object.keys(replacements).sort((a, b) => b.length - a.length);
    
    for (const oldStr of keys) {
        newContent = newContent.split(oldStr).join(replacements[oldStr]);
    }
    
    if (content !== newContent) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`Updated ${file}`);
    }
}

console.log("Done.");
