import React, { useState, useEffect } from 'react';
import { BookOpen, Download, Upload, CheckCircle, BarChart2, Award, PieChart, Calendar, AlertCircle } from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';
import { calculateTheoryMarks, calculateLabMarks } from '../utils/gradeCalculator';
import ExamPaperUpload from './ExamPaperUpload';

const InputField = ({ id, field, value, max, onChange, disabled }) => (
  <input 
    type="number"
    min="0"
    max={max}
    value={value}
    onChange={(e) => onChange(id, field, e.target.value)}
    disabled={disabled}
    className="w-14 sm:w-16 text-center text-sm p-1 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 rounded-md text-slate-900 dark:text-slate-100 font-medium focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    placeholder="--"
  />
);

export default function Marks({ searchQuery = '' }) {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [marksState, setMarksState] = useState({});
  const [selectedCourse, setSelectedCourse] = useState('1');
  const [gradingMode, setGradingMode] = useState('theory'); // 'theory' or 'lab'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);

  useEffect(() => {
    const fetchFreezeStatus = async () => {
      try {
        const { data, error } = await supabase
          .from('system_settings')
          .select('*')
          .limit(1);
          
        if (error) throw error;
        
        let globalFreeze = false;
        if (data && data.length > 0) {
          const row = data[0];
          if ('is_teacher_frozen' in row) {
            globalFreeze = !!row.is_teacher_frozen;
          } else {
            const match = data.find(item => item.key === 'is_teacher_frozen');
            if (match) {
              globalFreeze = match.value === 'true' || match.value === true || !!match.is_teacher_frozen;
            }
          }
        } else {
          globalFreeze = localStorage.getItem('modern_erp_is_teacher_frozen') === 'true';
        }
        
        // Fetch teacher individual freeze
        const { data: { user } } = await supabase.auth.getUser();
        let teacherFrozen = false;
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_frozen')
            .eq('id', user.id)
            .single();
          if (profile) {
            teacherFrozen = !!profile.is_frozen;
          }
        }
        
        setIsFrozen(globalFreeze || teacherFrozen);
      } catch (err) {
        console.warn("Supabase check freeze status failed, using local storage fallback:", err.message);
        const globalFreeze = localStorage.getItem('modern_erp_is_teacher_frozen') === 'true';
        setIsFrozen(globalFreeze);
      }
    };
    
    fetchFreezeStatus();
  }, []);

  const [assessmentDates, setAssessmentDates] = useState({
    theory: {
      ia1: '2026-05-10',
      ia2: '2026-05-15',
      cia1: '2026-05-18',
      cia2: '2026-05-20',
      cia3: '2026-05-22',
      cp: '2026-05-24'
    },
    lab: {
      cia1: '2026-05-12',
      cia2: '2026-05-18',
      cia3: '2026-05-25'
    }
  });

  const handleDateChange = (mode, field, val) => {
    setAssessmentDates(prev => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [field]: val
      }
    }));
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const { data: studentsData, error: studentsError } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'student');
          
        if (studentsError) throw studentsError;
        
        const fetchedStudents = studentsData || [];
        setStudents(fetchedStudents);

        if (fetchedStudents.length === 0) {
          setIsLoading(false);
          return;
        }

        const { data: marksData, error: marksError } = await supabase
          .from('cia_marks')
          .select('*')
          .eq('course_id', selectedCourse)
          .eq('semester', 2);
          
        if (marksError) throw marksError;
        
        const initial = {};
        fetchedStudents.forEach((s) => {
          const id = s.id;
          const markRecord = marksData?.find(m => m.student_id === id);
          if (markRecord) {
            initial[id] = {
              ia1: markRecord.ia_1 !== null ? markRecord.ia_1 : '',
              ia2: markRecord.ia_2 !== null ? markRecord.ia_2 : '',
              cia1: markRecord.cia_1 !== null ? markRecord.cia_1 : '',
              cia2: markRecord.cia_2 !== null ? markRecord.cia_2 : '',
              cia3: markRecord.cia_3 !== null ? markRecord.cia_3 : '',
              cp1: markRecord.cp_1 !== null ? markRecord.cp_1 : ''
            };
          } else {
            initial[id] = { ia1: '', ia2: '', cia1: '', cia2: '', cia3: '', cp1: '' };
          }
        });
        setMarksState(initial);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [selectedCourse]);

  const handleMarkChange = (id, field, value) => {
    // Only allow numbers
    if (value !== '' && isNaN(value)) return;
    
    const numValue = value === '' ? '' : Number(value);
    
    // Simple validation
    if (gradingMode === 'theory') {
      if ((field === 'ia1' || field === 'ia2') && numValue > 30) return;
      if ((field === 'cia1' || field === 'cia2') && numValue > 10) return;
      if ((field === 'cia3' || field === 'cp1') && numValue > 5) return;
    } else {
      // Lab mode: CIA-1 (10), CIA-2 (10), CIA-3 (10)
      if ((field === 'cia1' || field === 'cia2' || field === 'cia3') && numValue > 10) return;
      // Other fields are blocked/not used in lab mode
      if (field === 'ia1' || field === 'ia2' || field === 'cp1') return;
    }
    
    setMarksState(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: numValue
      }
    }));
  };


  // Calculate analytics
  let totalScoreSum = 0;
  let highestScore = 0;
  let passCount = 0;
  let validStudentsCount = 0;

  students.forEach((s, idx) => {
    const id = s.id || idx;
    const marks = marksState[id] || { ia1: '', ia2: '', cia1: '', cia2: '', cia3: '', cp1: '' };
    
    const { total, status } = gradingMode === 'theory'
      ? calculateTheoryMarks(
          marks.ia1,
          marks.ia2,
          marks.cia1,
          marks.cia2,
          marks.cia3,
          marks.cp1
        )
      : calculateLabMarks(
          marks.cia1,
          marks.cia2,
          marks.cia3
        );
    
    totalScoreSum += total;
    if (total > highestScore) highestScore = total;
    if (status === 'Pass') passCount++;
    validStudentsCount++;
  });

  const classAverage = validStudentsCount > 0 ? Math.round((totalScoreSum / validStudentsCount) * 10) / 10 : 0;
  const passPercentage = validStudentsCount > 0 ? Math.round((passCount / validStudentsCount) * 100) : 0;

  const filteredStudents = students.filter(student => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const matchesName = (student.full_name || student.first_name || '').toLowerCase().includes(query);
    const matchesUSN = student.roll_number ? student.roll_number.toLowerCase().includes(query) : false;
    return matchesName || matchesUSN;
  });

  const handlePublish = async () => {
    setIsSubmitting(true);
    try {
      const upsertData = students.map(s => {
        const id = s.id;
        const marks = marksState[id] || {};
        return {
          student_id: id,
          course_id: selectedCourse,
          semester: 2,
          ia_1: marks.ia1 === '' ? null : Number(marks.ia1),
          ia_2: marks.ia2 === '' ? null : Number(marks.ia2),
          cia_1: marks.cia1 === '' ? null : Number(marks.cia1),
          cia_2: marks.cia2 === '' ? null : Number(marks.cia2),
          cia_3: marks.cia3 === '' ? null : Number(marks.cia3),
          cp_1: marks.cp1 === '' ? null : Number(marks.cp1)
        };
      });
      
      const { data, error } = await supabase.from('cia_marks').upsert(upsertData, { onConflict: 'student_id, course_id' });
      
      if (error) throw error;
      
      toast.success("✅ Marks updated successfully!");
    } catch (error) {
      toast.error("❌ Failed to update marks: " + error.message);
      console.error("Error saving marks:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCSVImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const rows = text.split('\n').map(row => row.trim()).filter(row => row);
        
        const updatedMarks = { ...marksState };
        
        rows.forEach((row, idx) => {
          if (idx === 0) return; // Skip header
          const cols = row.split(',').map(c => c.trim());
          if (cols.length >= 7) {
            const usn = cols[0];
            const student = students.find(s => (s.roll_number || '').toLowerCase() === usn.toLowerCase());
            if (student) {
              updatedMarks[student.id] = {
                ia1: cols[1] !== undefined ? cols[1] : (updatedMarks[student.id]?.ia1 || ''),
                ia2: cols[2] !== undefined ? cols[2] : (updatedMarks[student.id]?.ia2 || ''),
                cia1: cols[3] !== undefined ? cols[3] : (updatedMarks[student.id]?.cia1 || ''),
                cia2: cols[4] !== undefined ? cols[4] : (updatedMarks[student.id]?.cia2 || ''),
                cia3: cols[5] !== undefined ? cols[5] : (updatedMarks[student.id]?.cia3 || ''),
                cp1: cols[6] !== undefined ? cols[6] : (updatedMarks[student.id]?.cp1 || '')
              };
            }
          }
        });
        
        setMarksState(updatedMarks);
        toast.success("📄 CSV data imported successfully!");
      } catch (error) {
        toast.error("❌ Failed to parse CSV file.");
        console.error(error);
      } finally {
        setIsImporting(false);
        event.target.value = null; // Reset input
      }
    };
    reader.onerror = () => {
      toast.error("❌ Failed to read file.");
      setIsImporting(false);
    };
    reader.readAsText(file);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    toast.info("🖨️ Preparing document for export...");
    
    setTimeout(() => {
      try {
        window.print();
      } catch (error) {
        console.error("Print failed", error);
        toast.error("❌ Failed to export document.");
      } finally {
        setIsExporting(false);
      }
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative flex justify-center items-center">
        <div className="text-slate-500 font-semibold text-lg">Loading student data...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative">

      {/* Warning Banner for ERP Freeze */}
      {isFrozen && (
        <div className="mb-6 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-xl p-4 flex items-center gap-3 text-rose-800 dark:text-rose-400 shadow-sm animate-fade-in print:hidden">
          <AlertCircle className="animate-pulse shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-sm">System Locked: Data entry deadline has passed</h4>
            <p className="text-xs opacity-90 mt-0.5">Please contact the ERP team to request an unfreeze.</p>
          </div>
        </div>
      )}

      {/* Exam Paper Upload */}
      <div className="print:hidden">
        <ExamPaperUpload />
      </div>

      {/* Hidden File Input */}
      <input type="file" accept=".csv" className="hidden" id="csv-upload" onChange={handleCSVImport} />

      {/* Header and Actions */}
      <div className="print:hidden mb-lg flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="relative group inline-block">
            <select disabled={isFrozen} value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className="appearance-none bg-white border border-slate-300 dark:bg-gray-800 dark:border-transparent rounded-lg font-headline-md text-headline-md font-bold tracking-tight text-slate-900 dark:text-white pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm disabled:opacity-75 disabled:cursor-not-allowed">
              <option className="text-base bg-white dark:bg-gray-800 text-slate-900 dark:text-white" value="1">BUILDING LLM APPLICATIONS (BTNX223)</option>
              <option className="text-base bg-white dark:bg-gray-800 text-slate-900 dark:text-white" value="2">ENGLISH ADVANCE (BTNX211)</option>
              <option className="text-base bg-white dark:bg-gray-800 text-slate-900 dark:text-white" value="3">DATA STRUCTURES (BTNX221)</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center text-slate-500 dark:text-gray-400 pr-3">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          <p className="font-body-sm text-body-sm text-slate-600 dark:text-gray-400 mt-1">Advanced CIA Grading Assessment</p>
        </div>
        
        <div className="flex gap-3 items-center">
          <button 
            onClick={() => document.getElementById('csv-upload').click()}
            disabled={isImporting || isFrozen}
            className={`bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent text-slate-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm font-semibold flex items-center justify-center gap-2 shadow-sm ${isImporting || isFrozen ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <Upload size={16} />
            <span className="hidden sm:inline">{isImporting ? 'Importing...' : 'Import CSV'}</span>
          </button>
          <button 
            onClick={handleExportPDF}
            disabled={isExporting || isFrozen}
            className={`bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent text-slate-700 dark:text-gray-300 py-2 px-4 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm font-semibold flex items-center justify-center gap-2 shadow-sm ${isExporting || isFrozen ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <Download size={16} />
            <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export to PDF'}</span>
          </button>
          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1 sm:mx-2"></div>
          <button 
            onClick={handlePublish}
            disabled={isSubmitting || isFrozen}
            className={`bg-blue-600 text-white py-2 px-4 sm:px-6 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-bold shadow-sm flex items-center justify-center gap-2 text-sm border border-transparent ${isSubmitting || isFrozen ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {isSubmitting ? 'Updating...' : 'Update Marks'}
          </button>
        </div>
      </div>

      {/* Grading Mode Toggle */}
      <div className="flex justify-start mb-6">
        <div className="bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl flex gap-1 border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
          <button
            disabled={isFrozen}
            onClick={() => setGradingMode('theory')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              gradingMode === 'theory'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-md scale-100'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/30'
            }`}
          >
            <BookOpen size={16} />
            Theory Courses
          </button>
          <button
            disabled={isFrozen}
            onClick={() => setGradingMode('lab')}
            className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
              gradingMode === 'lab'
                ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-md scale-100'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/30'
            }`}
          >
            <Award size={16} />
            Laboratory Courses
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-lg">
        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-md relative overflow-hidden shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <BarChart2 size={24} />
          </div>
          <div>
            <span className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold block mb-1">Class Average</span>
            <div className="font-headline-md text-headline-md font-bold text-slate-900 dark:text-white leading-none">{classAverage}<span className="text-lg text-slate-500 dark:text-gray-400 font-medium">/{gradingMode === 'theory' ? '50' : '30'}</span></div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-md relative overflow-hidden shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Award size={24} />
          </div>
          <div>
            <span className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold block mb-1">Highest Score</span>
            <div className="font-headline-md text-headline-md font-bold text-slate-900 dark:text-white leading-none">{highestScore}<span className="text-lg text-slate-500 dark:text-gray-400 font-medium">/{gradingMode === 'theory' ? '50' : '30'}</span></div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-md relative overflow-hidden shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <PieChart size={24} />
          </div>
          <div>
            <span className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-wider font-bold block mb-1">Pass Percentage</span>
            <div className="font-headline-md text-headline-md font-bold text-slate-900 dark:text-white leading-none">{passPercentage}%</div>
          </div>
        </div>
      </div>

      {/* Official Assessment Dates Settings card */}
      <div className="print:hidden bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl p-5 shadow-sm mb-lg">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3.5 flex items-center gap-2">
          <Calendar size={16} className="text-blue-600 dark:text-blue-400" />
          Official Assessment Dates (Date Conducted)
        </h3>
        
        {gradingMode === 'theory' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">IA-1 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.ia1} onChange={(e) => handleDateChange('theory', 'ia1', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">IA-2 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.ia2} onChange={(e) => handleDateChange('theory', 'ia2', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-1 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.cia1} onChange={(e) => handleDateChange('theory', 'cia1', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-2 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.cia2} onChange={(e) => handleDateChange('theory', 'cia2', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-3 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.cia3} onChange={(e) => handleDateChange('theory', 'cia3', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CP Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.theory.cp} onChange={(e) => handleDateChange('theory', 'cp', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-1 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.lab.cia1} onChange={(e) => handleDateChange('lab', 'cia1', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-2 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.lab.cia2} onChange={(e) => handleDateChange('lab', 'cia2', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-gray-400 mb-1">CIA-3 Date</label>
              <input type="date" disabled={isFrozen} value={assessmentDates.lab.cia3} onChange={(e) => handleDateChange('lab', 'cia3', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed" />
            </div>
          </div>
        )}
      </div>

      {/* Advanced Fast-Entry Data Grid */}
      <div className="marks-table-container bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {/* Header Row */}
          <div className={gradingMode === 'theory' 
            ? "min-w-[1020px] grid grid-cols-[80px_200px_repeat(6,90px)_100px_100px] items-center px-4 py-3 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent"
            : "min-w-[800px] grid grid-cols-[80px_200px_repeat(3,120px)_120px_120px] items-center px-4 py-3 bg-slate-50 dark:bg-gray-800/50 border-b border-slate-200 dark:border-transparent"
          }>
            <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold">USN</div>
            <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold">Student Name</div>
            
            {/* Input Columns */}
            {gradingMode === 'theory' ? (
              <>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Internal Assessment 1 (out of 30)">IA-1 (30)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Internal Assessment 2 (out of 30)">IA-2 (30)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 1 (out of 10)">CIA-1 (10)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 2 (out of 10)">CIA-2 (10)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 3 (out of 5)">CIA-3 (5)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Class Participation (out of 5)">CP (5)</div>
                <div className="font-code-label text-code-label text-slate-800 dark:text-slate-200 uppercase tracking-widest font-bold text-center">TOTAL (50)</div>
              </>
            ) : (
              <>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 1 (out of 10)">CIA-1 (10)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 2 (out of 10)">CIA-2 (10)</div>
                <div className="font-code-label text-code-label text-slate-600 dark:text-gray-400 uppercase tracking-widest font-bold text-center" title="Continuous Internal Assessment 3 (out of 10)">CIA-3 (10)</div>
                <div className="font-code-label text-code-label text-slate-800 dark:text-slate-200 uppercase tracking-widest font-bold text-center">TOTAL (30)</div>
              </>
            )}
            <div className="font-code-label text-code-label text-slate-800 dark:text-slate-200 uppercase tracking-widest font-bold text-center">STATUS</div>
          </div>
 
          <div className={gradingMode === 'theory' ? "min-w-[1020px] divide-y divide-slate-100 dark:divide-slate-700/50" : "min-w-[800px] divide-y divide-slate-100 dark:divide-slate-700/50"}>
            {filteredStudents.length === 0 ? (
              <div className="p-8 text-center opacity-70 text-slate-900 dark:text-slate-100">No students found.</div>
            ) : (
              filteredStudents.map((student, idx) => {
                const id = student.id || idx;
                const marks = marksState[id] || { ia1: '', ia2: '', cia1: '', cia2: '', cia3: '', cp1: '' };
                
                const { total, status, color } = gradingMode === 'theory'
                  ? calculateTheoryMarks(
                      marks.ia1,
                      marks.ia2,
                      marks.cia1,
                      marks.cia2,
                      marks.cia3,
                      marks.cp1
                    )
                  : calculateLabMarks(
                      marks.cia1,
                      marks.cia2,
                      marks.cia3
                    );
 
                const displayColor = color || (status === 'Pass' ? 'text-emerald-600' : 'text-slate-800 dark:text-slate-200 font-bold');
                const isNE = status === 'NE';
                const fullName = student.full_name || (student.first_name ? `${student.first_name} ${student.last_name || ''}` : 'Unknown Student');
                const initials = fullName.substring(0, 2).toUpperCase();
 
                return (
                  <div 
                    key={id} 
                    className={`${
                      gradingMode === 'theory'
                        ? 'grid grid-cols-[80px_200px_repeat(6,90px)_100px_100px]'
                        : 'grid grid-cols-[80px_200px_repeat(3,120px)_120px_120px]'
                    } items-center px-4 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-2 ${
                      isNE ? 'bg-slate-100/50 dark:bg-slate-900/60 border-l-slate-400' : 'border-l-transparent'
                    }`}
                  >
                    <div className="font-code-label text-code-label text-slate-500 dark:text-gray-400">
                      {student.roll_number || `10${idx + 1}`}
                    </div>
                    
                    <div className="flex items-center gap-3 pr-2 truncate">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-transparent flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-gray-300 shrink-0">
                        {initials}
                      </div>
                      <span className="font-body-sm text-body-sm font-medium text-slate-900 dark:text-slate-100 truncate" title={fullName}>
                        {fullName}
                      </span>
                    </div>
                    
                    {gradingMode === 'theory' ? (
                      <>
                        <div className="flex justify-center"><InputField id={id} field="ia1" value={marks.ia1} max={30} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="ia2" value={marks.ia2} max={30} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cia1" value={marks.cia1} max={10} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cia2" value={marks.cia2} max={10} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cia3" value={marks.cia3} max={5} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cp1" value={marks.cp1} max={5} onChange={handleMarkChange} disabled={isFrozen} /></div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-center"><InputField id={id} field="cia1" value={marks.cia1} max={10} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cia2" value={marks.cia2} max={10} onChange={handleMarkChange} disabled={isFrozen} /></div>
                        <div className="flex justify-center"><InputField id={id} field="cia3" value={marks.cia3} max={10} onChange={handleMarkChange} disabled={isFrozen} /></div>
                      </>
                    )}
                    
                    {/* Read-only output calculations */}
                    <div className="text-center font-bold text-slate-900 dark:text-slate-100 text-base">
                      {total}
                    </div>
                    <div className={`text-center text-sm ${displayColor}`}>
                      {status}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
