import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Megaphone, Upload, Loader2, FileText, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BroadcastAnnouncement() {
  const [targetClass, setTargetClass] = useState('10-A Science');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [teacherId, setTeacherId] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setTeacherId(user.id);
        }
      } catch (err) {
        console.error('Error fetching current user:', err);
      }
    };
    fetchUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error('Please enter an announcement title.');
      return;
    }
    if (!message.trim()) {
      toast.error('Please enter the announcement details.');
      return;
    }

    setIsSubmitting(true);

    try {
      let fileUrl = null;

      if (file) {
        // Upload to class-materials storage bucket
        const fileExt = file.name.split('.').pop();
        const randomizedName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('class-materials')
          .upload(randomizedName, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        // Retrieve public URL of the uploaded file
        const { data } = supabase.storage
          .from('class-materials')
          .getPublicUrl(randomizedName);

        if (data) {
          fileUrl = data.publicUrl;
        }
      }

      // Insert new announcement row
      const { error: dbError } = await supabase
        .from('announcements')
        .insert([
          {
            title: title.trim(),
            message: message.trim(),
            target_class: targetClass,
            teacher_id: teacherId,
            file_url: fileUrl
          }
        ]);

      if (dbError) throw dbError;

      toast.success("Announcement broadcasted successfully!");
      
      // Clear form fields
      setTitle('');
      setMessage('');
      setFile(null);
      
      const fileInput = document.getElementById('broadcast-file');
      if (fileInput) {
        fileInput.value = '';
      }

    } catch (error) {
      console.error('Error broadcasting announcement:', error);
      toast.error(error.message || 'Failed to post announcement. Please verify database tables and storage bucket configurations.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 shadow-sm">
      <h3 className="font-headline-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
        <Megaphone size={20} className="text-blue-600 dark:text-blue-400" />
        Broadcast Announcement
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1.5">
            Target Class
          </label>
          <select
            value={targetClass}
            onChange={(e) => setTargetClass(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <option value="10-A Science">10-A Science</option>
            <option value="10-B Mathematics">10-B Mathematics</option>
            <option value="9-C Physics">9-C Physics</option>
            <option value="B.Tech CSE - 2nd Sem">B.Tech CSE - 2nd Sem</option>
            <option value="M.Sc Yoga - 1st Sem">M.Sc Yoga - 1st Sem</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1.5">
            Announcement Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Exam Schedule Release or Lab Submission"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-400"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1.5">
            Message / Details
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write announcement details..."
            rows={3}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-400 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-gray-400 uppercase mb-1.5">
            Attach Resource (PDF, DOCX)
          </label>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer transition-colors text-sm text-slate-600 dark:text-slate-300 font-medium">
              <Upload size={16} />
              <span>{file ? 'Change File' : 'Choose File'}</span>
              <input
                id="broadcast-file"
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={(e) => setFile(e.target.files[0] || null)}
                className="hidden"
              />
            </label>
            {file && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400 truncate max-w-[200px]">
                <FileText size={14} className="shrink-0 text-slate-400" />
                <span className="truncate">{file.name}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-2.5 px-4 rounded-lg transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Posting announcement...
            </>
          ) : (
            <>
              <CheckCircle size={16} />
              Post to Students
            </>
          )}
        </button>
      </form>
    </div>
  );
}
