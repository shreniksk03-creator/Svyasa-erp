import os
import glob
import re

replacements = {
    "bg-blue-600": "bg-brand-orange",
    "hover:bg-blue-700": "hover:bg-brand-gold",
    "text-blue-600": "text-brand-orange",
    "text-blue-700": "text-brand-orange",
    "bg-blue-50": "bg-brand-gold/10",
    "bg-blue-100": "bg-brand-teal/10",
    "bg-green-500": "bg-brand-teal",
    "text-green-600": "text-brand-teal",
    "text-green-700": "text-brand-teal",
    "bg-green-100": "bg-brand-teal/10",
    "dark:bg-green-900/30": "dark:bg-brand-teal/20",
    "dark:text-green-400": "dark:text-brand-teal",
    "bg-red-50": "bg-brand-maroon/10",
    "bg-red-100": "bg-brand-maroon/20",
    "text-red-500": "text-brand-maroon",
    "text-red-600": "text-brand-maroon",
    "text-red-700": "text-brand-maroon",
    "bg-red-500": "bg-brand-maroon",
    "dark:text-red-400": "dark:text-brand-maroon",
    "dark:bg-red-900/30": "dark:bg-brand-maroon/20",
    "border-blue-600": "border-brand-orange",
    "border-blue-300": "border-brand-gold/50",
    "hover:border-blue-700": "hover:border-brand-gold",
    "ring-blue-500/50": "ring-brand-gold/50",
    "ring-blue-500": "ring-brand-orange",
    "focus:border-blue-500": "focus:border-brand-orange",
    "bg-blue-500": "bg-brand-orange",
    "text-blue-800": "text-brand-dark",
    "dark:text-blue-400": "dark:text-brand-gold",
    "dark:bg-blue-900/30": "dark:bg-brand-orange/20",
    "dark:bg-blue-900/20": "dark:bg-brand-orange/10",
    "dark:bg-blue-900/40": "dark:bg-brand-orange/20",
    "hover:bg-blue-50": "hover:bg-brand-gold/10",
}

for filepath in glob.glob("src/components/*.jsx"):
    with open(filepath, 'r') as f:
        content = f.read()
    
    new_content = content
    for old, new in replacements.items():
        # Ensure we are matching word boundaries for tailwind classes if needed,
        # but string replacement should be safe enough for exact tailwind class names
        # except when one string is a substring of another.
        # e.g., 'bg-blue-50' in 'bg-blue-500' -> sorted by length descending
        pass
        
    for old in sorted(replacements.keys(), key=len, reverse=True):
        new_content = new_content.replace(old, replacements[old])
        
    if content != new_content:
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

print("Done.")
