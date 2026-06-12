import React, { useState, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { toast } from 'react-hot-toast';
import {
  Calendar,
  FileText,
  UploadCloud,
  Download,
  X,
  AlertCircle,
  File,
  Loader2,
  CheckCircle2
} from 'lucide-react';

export default function StudentLeaveForm({ profile }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // Download Standard Leave Format PDF/Blob
  const handleDownloadFormat = () => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const studentName = profile?.full_name || '';
    const rollNumber = profile?.roll_number || profile?.usn || '';
    const branch = profile?.branch || 'Computer Science & Engineering';
    const semester = profile?.semester || '2nd Semester';

    const content = `==================================================================
                 S-VYASA DEEMED TO BE UNIVERSITY
               STANDARD MEDICAL LEAVE APPLICATION FORM
==================================================================

Date of Application: ${today}

TO:
The Academic Dean / Coordinator,
S-VYASA Deemed to be University,
Bengaluru, India.

SUBJECT: Application for Medical / Long-term Leave of Absence

Respected Sir/Madam,

I, the undersigned student, am writing to request a medical leave of absence
due to health circumstances that prevent me from attending regular academic
sessions/classes.

STUDENT PARTICULARS:
--------------------
Student Name  : ${studentName}
Roll Number   : ${rollNumber}
Department    : ${branch}
Semester      : ${semester}

LEAVE PERIOD DETAILS:
---------------------
Start Date    : ${startDate || '__________________'}
End Date      : ${endDate || '__________________'}
Total Duration: ${startDate && endDate ? `${Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1} day(s)` : '______ day(s)'}

REASON FOR LEAVE:
-----------------
${reason || 'Reason for medical leave: [Please state your primary medical condition / reason here]'}

SUPPORTING DOCUMENTS:
---------------------
Medical Certificate & Prescriptions attached: [ Yes ]

DECLARATION:
------------
I hereby declare that the information provided above is true and accurate.
I will ensure that I complete all missed academic coursework and maintain 
the required attendance threshold upon recovery and return.

Yours sincerely,


___________________________
(Signature of Student)


RECOMMENDATIONS & APPROVALS:
----------------------------

Parent/Guardian Signature: _______________________

Hostel Warden Signature  : _______________________

Approved / Rejected by   : _______________________ (Dean / Faculty Head)

==================================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Standard_Leave_Format_${rollNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Leave format document generated and downloaded.');
  };

  // Drag and Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const allowedExtensions = ['pdf', 'png', 'jpg', 'jpeg'];
    const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
    
    if (!allowedExtensions.includes(fileExtension)) {
      toast.error('Invalid file type! Please upload a PDF, PNG, or JPG document.');
      return;
    }

    // Limit size to 5MB
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5MB limit.');
      return;
    }

    setFile(selectedFile);
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      toast.error('Please specify both Start Date and End Date.');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error('Start Date must be before or equal to End Date.');
      return;
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason for the leave.');
      return;
    }

    if (!file) {
      toast.error('Please upload a supporting medical certificate.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload file to Supabase Storage bucket 'medical-documents'
      const fileExt = file.name.split('.').pop();
      const randomizedName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('medical-documents')
        .upload(randomizedName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // 2. Retrieve public URL
      const { data: { publicUrl } } = supabase.storage
        .from('medical-documents')
        .getPublicUrl(randomizedName);

      // 3. Insert new row in 'leave_requests' table
      const { error: dbError } = await supabase
        .from('leave_requests')
        .insert([
          {
            student_id: profile?.id,
            start_date: startDate,
            end_date: endDate,
            reason: reason.trim(),
            document_url: publicUrl,
            status: 'Pending'
          }
        ]);

      if (dbError) throw dbError;

      toast.success('Medical leave application submitted successfully!');
      
      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error submitting leave request:', error);
      toast.error(error.message || 'Failed to submit leave application. Please check your storage settings.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-6 md:p-8 shadow-sm max-w-2xl mx-auto transition-all duration-300 animate-fade-in-up">
      <div className="flex items-center gap-4 mb-6 border-b border-slate-100 dark:border-slate-700/50 pb-5">
        <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-inner">
          <FileText size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Apply for Medical/Long Leave</h3>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-0.5">Submit medical proof to request official leaves or attendance exemption.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date pickers in grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
              <Calendar size={16} className="text-slate-400" />
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-xl px-4 py-3 text-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-sm"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
              <Calendar size={16} className="text-slate-400" />
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-xl px-4 py-3 text-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-sm"
              required
            />
          </div>
        </div>

        {/* Reason Textarea */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300">
            Reason for Leave
          </label>
          <textarea
            rows="4"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please detail the reason for leave and medical condition..."
            className="w-full bg-slate-50 dark:bg-gray-900/50 border border-slate-300 dark:border-transparent rounded-xl px-4 py-3 text-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm resize-none leading-relaxed"
            maxLength={1000}
            required
          ></textarea>
        </div>

        {/* Supporting file upload */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300">
            Supporting Medical Document
          </label>
          
          {!file ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 relative overflow-hidden group ${
                dragActive
                  ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-900/10'
                  : 'border-slate-300 hover:border-blue-400 dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg"
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-gray-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                <UploadCloud size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-gray-200">
                  Drag and drop your file here, or <span className="text-blue-600 dark:text-blue-400 hover:underline">browse</span>
                </p>
                <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">
                  Supports PDF, PNG, JPG (Max 5MB)
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-gray-900/30 border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <File size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate pr-2">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-gray-500">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.name.split('.').pop().toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors focus:outline-none"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Warning Alert Note */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-xl p-4 flex gap-3 text-amber-800 dark:text-amber-300">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed font-medium">
            <span className="font-bold">Important:</span> Only official medical certificates issued by registered healthcare professionals are valid. Attendance credit is subject to verify and approval by the Academic Dean.
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
          <button
            type="button"
            onClick={handleDownloadFormat}
            className="w-full sm:w-auto flex items-center justify-center gap-2 text-slate-600 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200 font-semibold text-sm py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-200 dark:border-transparent cursor-pointer focus:outline-none"
          >
            <Download size={16} />
            Download Standard Format
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 px-8 rounded-lg transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
              isSubmitting ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                Submit Leave Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
