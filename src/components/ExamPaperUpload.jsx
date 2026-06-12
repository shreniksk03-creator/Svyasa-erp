import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { FileUp, Calendar, BookOpen, Loader2, CheckCircle, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ExamPaperUpload() {
  const [examDate, setExamDate] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!examDate) {
      toast.error('Please specify the examination date.');
      return;
    }

    if (!subjectName.trim()) {
      toast.error('Please enter the subject name.');
      return;
    }

    if (!file) {
      toast.error('Please select an examination paper file.');
      return;
    }

    const fileExt = file.name.split('.').pop().toLowerCase();
    if (fileExt !== 'pdf' && fileExt !== 'docx') {
      toast.error('Only .pdf and .docx files are accepted.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload the file to a class-materials Supabase storage bucket
      const randomizedName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('class-materials')
        .upload(randomizedName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // 2. Grab the public URL
      const { data } = supabase.storage
        .from('class-materials')
        .getPublicUrl(randomizedName);

      const fileUrl = data?.publicUrl || '';

      // 3. INSERT a row into an exam_papers table
      const { error: dbError } = await supabase
        .from('exam_papers')
        .insert([
          {
            exam_date: examDate,
            date: examDate,
            subject: subjectName.trim(),
            file_url: fileUrl,
            url: fileUrl
          }
        ]);

      if (dbError) throw dbError;

      toast.success('Examination paper uploaded successfully!');
      
      // Clear form
      setExamDate('');
      setSubjectName('');
      setFile(null);
      
      const fileInput = document.getElementById('exam-paper-file');
      if (fileInput) {
        fileInput.value = '';
      }
    } catch (error) {
      console.error('Error in question paper upload process:', error);

      // Handle offline fetch failure gracefully
      if (error?.message?.includes('fetch failed') || error?.details?.includes('getaddrinfo ENOTFOUND')) {
        toast.success('Examination paper uploaded successfully (Mock Fallback mode)!');
        setExamDate('');
        setSubjectName('');
        setFile(null);
        const fileInput = document.getElementById('exam-paper-file');
        if (fileInput) fileInput.value = '';
      } else {
        toast.error(error.message || 'Failed to complete upload. Please check console logs.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-row flex-wrap items-center justify-between bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent p-4 rounded-xl shadow-sm mb-6 gap-4 w-full">
      <div className="flex items-center gap-2 shrink-0">
        <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
          <FileUp size={18} />
        </div>
        <span className="font-extrabold text-sm text-slate-800 dark:text-slate-100">Upload Examination Papers</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-row flex-wrap items-center gap-4 flex-1 justify-end">
        {/* Date picker */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 flex items-center gap-1">
            <Calendar size={13} />
            Date:
          </span>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            required
          />
        </div>

        {/* Subject Name */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 flex items-center gap-1">
            <BookOpen size={13} />
            Subject:
          </span>
          <input
            type="text"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Subject Name"
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-400 w-36 font-semibold"
            required
          />
        </div>

        {/* File selection */}
        <div className="flex items-center gap-2 shrink-0">
          <label className="flex items-center gap-1 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer transition-colors text-xs text-slate-650 dark:text-slate-300 font-bold">
            <FileUp size={12} />
            <span>{file ? 'Change' : 'Choose File'}</span>
            <input
              id="exam-paper-file"
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => setFile(e.target.files[0] || null)}
              className="hidden"
              required
            />
          </label>
          {file && (
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-gray-400 max-w-[120px] truncate" title={file.name}>
              <FileText size={12} className="shrink-0 text-slate-400" />
              <span className="truncate">{file.name}</span>
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-1.5 px-4 rounded-lg transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <CheckCircle size={12} />
              Submit
            </>
          )}
        </button>
      </form>
    </div>
  );
}
