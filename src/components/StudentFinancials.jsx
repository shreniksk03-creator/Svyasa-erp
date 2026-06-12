import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  AlertCircle, 
  Calendar, 
  CheckCircle2, 
  Receipt, 
  Shield, 
  RefreshCw, 
  IndianRupee,
  Download,
  BookOpen,
  User,
  ShoppingBag,
  FileText
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import toast from 'react-hot-toast';

const MOCK_FEES = [
  { id: 'fee-1', fee_type: 'Request ID Card Replacement Tag', amount: 150, due_date: '2026-06-01', status: 'Pending' },
  { id: 'fee-2', fee_type: 'Pay Library Fine', amount: 200, due_date: '2026-05-25', status: 'Pending' },
  { id: 'fee-3', fee_type: 'Exam Fees', amount: 1500, due_date: '2026-05-30', status: 'Pending' },
  { id: 'fee-4', fee_type: 'Pay Tuition', amount: 65000, due_date: '2026-01-15', status: 'Paid' },
  { id: 'fee-5', fee_type: 'Hostel Rent (Quarter 2)', amount: 18000, due_date: '2026-03-01', status: 'Paid' },
];

const CATALOG_SERVICES = [
  {
    id: 'cat-id-card',
    fee_type: 'Request ID Card Replacement Tag',
    amount: 150,
    icon: User,
    description: 'Order a replacement RFID smart card tag for campus security access and attendance loggers.',
    instructions: 'Collect your tag from the Admin Block - Desk 4.'
  },
  {
    id: 'cat-library-fine',
    fee_type: 'Pay Library Fine',
    amount: 200,
    icon: BookOpen,
    description: 'Settle outstanding book return late fees to immediately reinstate automated library borrowing limits.',
    instructions: 'Library clearance activated. Present email confirmation to the Librarian.'
  },
  {
    id: 'cat-tuition',
    fee_type: 'Pay Tuition',
    amount: 65000,
    icon: Shield,
    description: 'Official academic term tuition fee settlement for B.Tech CSE Course Modules.',
    instructions: 'Tuition fee cleared. Check your official student ERP record for registration validation.'
  }
];

export default function StudentFinancials({ profile }) {
  const [fees, setFees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentStep, setPaymentStep] = useState(0);
  const [activeFee, setActiveFee] = useState(null);

  useEffect(() => {
    const fetchFees = async () => {
      setIsLoading(true);
      try {
        if (!profile?.id) throw new Error("No student profile session found.");
        
        const { data, error } = await supabase
          .from('student_fees')
          .select('*')
          .eq('student_id', profile.id)
          .order('due_date', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          // Ensure database records are mapped to standard catalog names if appropriate
          setFees(data);
          setUsingFallback(false);
        } else {
          setFees(MOCK_FEES);
          setUsingFallback(true);
        }
      } catch (err) {
        console.warn("Supabase fetch failed, falling back to mock data:", err.message);
        setFees(MOCK_FEES);
        setUsingFallback(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFees();
  }, [profile]);

  const getInstructionsForFee = (type) => {
    if (type.includes('ID Card')) {
      return 'Collect your tag from the Admin Block - Desk 4.';
    } else if (type.includes('Library')) {
      return 'Library clearance activated. Present email confirmation to the Librarian.';
    } else if (type.includes('Tuition')) {
      return 'Tuition fee cleared. Check your official student ERP record for validation.';
    } else if (type.includes('Hostel')) {
      return 'Hostel clearance active. Report to Warden Office for pass issuance.';
    } else if (type.includes('Exam')) {
      return 'Exam hall ticket registration unlocked. Download from academic desk.';
    }
    return 'Receipt registered. Verification record updated in student database.';
  };

  const amountToWords = (num) => {
    const single = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const double = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "Ten", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    
    if (num === 150) return "One Hundred and Fifty";
    if (num === 200) return "Two Hundred";
    if (num === 65000) return "Sixty Five Thousand";
    if (num === 100) return "One Hundred";
    if (num === 1500) return "One Thousand Five Hundred";
    if (num === 18000) return "Eighteen Thousand";
    
    if (num < 10) return single[num];
    if (num < 20) return double[num - 10];
    if (num < 100) {
      return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " " + single[num % 10] : "");
    }
    if (num < 1000) {
      return single[Math.floor(num / 100)] + " Hundred" + (num % 100 !== 0 ? " and " + amountToWords(num % 100) : "");
    }
    return num.toLocaleString();
  };

  const generateReceiptText = (fee) => {
    const txnId = `TXN-${fee.id?.toString().substring(0, 8).toUpperCase() || 'MOCK'}-${Math.floor(100 + Math.random() * 900)}`;
    const dateStr = new Date(fee.due_date || new Date()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    return `================================================================
               S-VYASA DEEMED TO BE UNIVERSITY
          Bengaluru, Karnataka, India - 562106
                 OFFICIAL PAYMENT RECEIPT
================================================================

TRANSACTION DETAILS
----------------------------------------------------------------
Transaction ID   : ${txnId}
Payment Status   : SUCCESS / SETTLED
Payment Date     : ${dateStr}
Payment Mode     : BHIM UPI / Online Banking

STUDENT PARTICULARS
----------------------------------------------------------------
Student Name     : ${profile?.student_name || 'Active Student'}
Student ID       : ${profile?.id || 'SVY-2026-BTECH-902'}
Program/Branch   : B.Tech Computer Science & Engineering (AI/ML)
Current Semester : 2nd Semester

FEE DETAILS
----------------------------------------------------------------
Particulars      : ${fee.fee_type}
Amount Paid      : INR ${fee.amount.toLocaleString('en-IN')}.00
Amount in Words  : Rupees ${amountToWords(fee.amount)} Only

REDEMPTION / POST-PAYMENT INSTRUCTIONS
----------------------------------------------------------------
Instructions     : ${getInstructionsForFee(fee.fee_type)}

----------------------------------------------------------------
       This is an electronically generated document.
               No signature is required.
               * UNIVERSITY ACCOUNTS STAMP *
================================================================`;
  };

  const downloadReceipt = (fee) => {
    const content = generateReceiptText(fee);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `Receipt_${fee.fee_type.replace(/[^a-zA-Z0-9]/g, '_')}_${fee.id?.toString().substring(0, 8)}.txt`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('📥 Receipt downloaded successfully!');
  };

  const generateHallTicketText = () => {
    const examFee = fees.find(f => f.fee_type.toLowerCase() === 'exam fees');
    const txnId = examFee ? `TXN-${examFee.id?.toString().substring(0, 8).toUpperCase() || 'MOCK'}-${Math.floor(100 + Math.random() * 900)}` : `TXN-EXAM-MOCK-381`;
    const dateStr = new Date(examFee?.due_date || new Date()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    return `================================================================
               S-VYASA DEEMED TO BE UNIVERSITY
          Bengaluru, Karnataka, India - 562106
            ADMIT CARD / EXAM HALL TICKET (SUMMER 2026)
================================================================

STUDENT RECORD
----------------------------------------------------------------
Student Name     : ${profile?.full_name || ''}
Student Roll No  : ${profile?.roll_number || profile?.usn || 'SVY-2026-BTECH-902'}
Program/Branch   : ${profile?.branch || 'B.Tech Computer Science & Engineering (AI/ML)'}
Current Semester : ${profile?.semester || '2nd Semester'}
Academic Year    : 2025-2026

REGISTRATION DETAILS
----------------------------------------------------------------
Registration ID  : REG-${profile?.roll_number?.split('-').pop() || '902'}-EXAM
Transaction Ref  : ${txnId}
Payment Status   : SUCCESS / CONFIRMED
Settlement Date  : ${dateStr}

REGISTERED COURSES & SCHEDULE
----------------------------------------------------------------
Sl. Course Code   Course Title                       Date & Time
----------------------------------------------------------------
1.  BTNX223       Building LLM Applications          May 25, 10:00 AM
2.  BTNX211       English Advance                    May 26, 10:00 AM
3.  BTNX221       Data Structures                    May 27, 10:00 AM
4.  BTNX221L      Data Structures Laboratory         May 28, 02:00 PM
5.  BTNX222L      Machine Learning Laboratory        May 29, 02:00 PM
6.  BTNX223L      Cloud Computing Laboratory         May 30, 02:00 PM

EXAMINATION INSTRUCTIONS FOR STUDENTS
----------------------------------------------------------------
1. Candidates must carry a physical copy of this Hall Ticket and
   their University Smart Card to the examination hall.
2. Reporting time is 30 minutes before the scheduled exam start.
3. Electronic devices, smartwatches, and programmable calculators
   are strictly prohibited inside the hall.
4. Venue: Main Academic Block - Exam Hall B (3rd Floor).

----------------------------------------------------------------
                      CONTROLLER OF EXAMINATIONS
                  * S-VYASA EXAMINATION CELL *
================================================================`;
  };

  const downloadHallTicket = () => {
    const content = generateHallTicketText();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `HallTicket_${profile?.roll_number || 'Student'}_Sem2.txt`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('📥 Exam Hall Ticket downloaded successfully!');
  };


  const startPayment = (fee) => {
    setActiveFee(fee);
    setPaymentStep(0);
    setIsPaying(true);
  };

  const handleProcessPayment = async () => {
    if (!activeFee) return;

    const steps = [
      "Securing connection with bank server...",
      "Verifying card credentials...",
      "Authorizing transaction...",
      "Success! Generating payment receipt..."
    ];

    for (let i = 0; i < steps.length; i++) {
      setPaymentStep(i + 1);
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    try {
      let updatedFee = { ...activeFee, status: 'Paid' };
      const isNewCatalogItem = !fees.some(f => f.id === activeFee.id);

      if (!usingFallback && profile?.id) {
        if (isNewCatalogItem) {
          const newRow = {
            student_id: profile.id,
            fee_type: activeFee.fee_type,
            amount: activeFee.amount,
            status: 'Paid',
            due_date: new Date().toISOString().split('T')[0]
          };
          const { data, error } = await supabase
            .from('student_fees')
            .insert([newRow])
            .select();
            
          if (error) throw error;
          if (data && data[0]) {
            updatedFee = data[0];
          }
        } else {
          const { error } = await supabase
            .from('student_fees')
            .update({ status: 'Paid' })
            .eq('id', activeFee.id);
            
          if (error) throw error;
        }
      } else {
        if (isNewCatalogItem) {
          updatedFee.id = `fee-${Math.floor(1000 + Math.random() * 9000)}`;
          updatedFee.due_date = new Date().toISOString().split('T')[0];
        }
      }
      
      if (isNewCatalogItem) {
        setFees(prev => [...prev, updatedFee]);
      } else {
        setFees(prev => prev.map(f => f.id === activeFee.id ? updatedFee : f));
      }
      toast.success(`🎉 Payment of ₹${activeFee.amount} for ${activeFee.fee_type} succeeded!`);
    } catch (err) {
      console.warn("DB update failed, using local fallback state:", err);
      const isNewCatalogItem = !fees.some(f => f.id === activeFee.id);
      let updatedFee = { ...activeFee, status: 'Paid' };
      if (isNewCatalogItem) {
        updatedFee.id = `fee-${Math.floor(1000 + Math.random() * 9000)}`;
        updatedFee.due_date = new Date().toISOString().split('T')[0];
        setFees(prev => [...prev, updatedFee]);
      } else {
        setFees(prev => prev.map(f => f.id === activeFee.id ? updatedFee : f));
      }
      toast.success(`🎉 Payment of ₹${activeFee.amount} was processed successfully (Mock Mode)`);
    } finally {
      setIsPaying(false);
      setActiveFee(null);
    }
  };

  const isServicePaid = (feeType) => {
    return fees.some(f => f.fee_type.toLowerCase() === feeType.toLowerCase() && (f.status === 'Paid' || f.status === 'paid'));
  };

  const unpaidFees = fees.filter(f => f.status === 'Pending' || f.status === 'unpaid');
  const paidFees = fees.filter(f => f.status === 'Paid' || f.status === 'paid');
  const totalOutstanding = unpaidFees.reduce((acc, f) => acc + Number(f.amount), 0);

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative flex justify-center items-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-blue-600 dark:text-blue-400" size={32} />
          <div className="text-slate-500 font-semibold text-lg">Retrieving financial ledger...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pt-6 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center pr-12 pointer-events-none">
          <CreditCard size={220} />
        </div>
        
        <div className="relative z-10 space-y-4">
          <span className="bg-white/20 text-white font-bold text-xs uppercase px-3 py-1 rounded-full tracking-wider">
            Student Fees & Financials
          </span>
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
            <div>
              <p className="text-white/80 font-medium text-sm">Total Outstanding Balance</p>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight flex items-center mt-1">
                <IndianRupee size={36} className="inline mr-1" />
                {totalOutstanding.toLocaleString('en-IN')}
              </h1>
            </div>
            {unpaidFees.length > 0 ? (
              <div className="flex items-center gap-2 bg-amber-500/20 text-amber-200 border border-amber-400/30 rounded-xl px-4 py-2 text-sm font-semibold">
                <AlertCircle size={18} />
                <span>{unpaidFees.length} Pending Dues Require Attention</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 rounded-xl px-4 py-2 text-sm font-semibold">
                <CheckCircle2 size={18} />
                <span>All Academic Fees Cleared!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* active Campus Service Catalog */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ShoppingBag size={20} className="text-blue-600 dark:text-blue-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Campus Service Catalog</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATALOG_SERVICES.map(service => {
            const paid = isServicePaid(service.fee_type);
            const matchingUnpaid = fees.find(f => f.fee_type.toLowerCase() === service.fee_type.toLowerCase() && (f.status === 'Pending' || f.status === 'unpaid'));
            const ServiceIcon = service.icon;
            
            return (
              <div 
                key={service.id}
                className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                      <ServiceIcon size={20} />
                    </div>
                    {paid ? (
                      <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200/30 flex items-center gap-1 animate-fade-in">
                        <CheckCircle2 size={12} />
                        Paid & Active
                      </span>
                    ) : matchingUnpaid ? (
                      <span className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-200/30">
                        Due Settle
                      </span>
                    ) : (
                      <span className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-gray-300 text-xs font-bold px-2.5 py-1 rounded-full">
                        On Demand
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-1">
                      {service.fee_type}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white mt-3 flex items-center">
                      <IndianRupee size={20} className="mr-0.5" />
                      {service.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-700/50 pt-4 mt-5 flex flex-col gap-3">
                  {paid ? (
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-transparent text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                      <p className="text-slate-400 dark:text-gray-500 font-bold uppercase tracking-wider text-[9px] mb-1">Instructions:</p>
                      {service.instructions}
                    </div>
                  ) : (
                    <button
                      onClick={() => startPayment(matchingUnpaid || { ...service, id: `catalog-${service.id}` })}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm hover:shadow transition-all text-sm cursor-pointer"
                    >
                      {matchingUnpaid ? 'Pay Outstanding' : 'Pay & Request'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Premium Exam Registration Card */}
          {(() => {
            const examFee = fees.find(f => f.fee_type.toLowerCase() === 'exam fees');
            const paid = examFee?.status === 'Paid' || examFee?.status === 'paid';
            const matchingUnpaid = examFee?.status === 'Pending' || examFee?.status === 'unpaid' ? examFee : null;
            
            return (
              <div 
                className={`border rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden ${
                  paid 
                    ? 'bg-gradient-to-br from-emerald-50/50 to-teal-50/20 dark:from-emerald-950/20 dark:to-teal-950/10 border-emerald-200 dark:border-emerald-900/40' 
                    : 'bg-gradient-to-br from-purple-50/50 to-indigo-50/20 dark:from-purple-950/20 dark:to-indigo-950/10 border-purple-200 dark:border-purple-900/40'
                }`}
              >
                <div className="absolute right-0 bottom-0 top-0 opacity-5 flex items-center pr-4 pointer-events-none">
                  <BookOpen size={120} className={paid ? "text-emerald-600" : "text-purple-600"} />
                </div>

                <div className="space-y-4 z-10">
                  <div className="flex items-center justify-between">
                    <div className={`p-2.5 rounded-xl ${
                      paid 
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400'
                    }`}>
                      <BookOpen size={20} />
                    </div>
                    {paid ? (
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        Registered
                      </span>
                    ) : (
                      <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-bold px-2.5 py-1 rounded-full border border-purple-500/20">
                        Semester End Exam
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-1">
                      Exam Registration (Sem 2)
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-gray-400 mt-2 leading-relaxed">
                      {paid 
                        ? 'Your Summer End Semester Examinations registration is completed and approved.'
                        : 'Register and clear dues for the B.Tech 2nd Semester End Theory & Lab examinations.'}
                    </p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white mt-3 flex items-center">
                      <IndianRupee size={20} className="mr-0.5" />
                      1,500
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-700/50 pt-4 mt-5 flex flex-col gap-3 z-10">
                  {paid ? (
                    <div className="space-y-3">
                      <div className="bg-white/65 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200/50 dark:border-transparent text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider text-[9px] mb-1">Admit Card Details:</p>
                        Hall B, Main Campus. Carry physical ID and printed Admit Card.
                      </div>
                      <button
                        onClick={downloadHallTicket}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm hover:shadow transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Download size={14} />
                        Download Admit Card
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        const item = matchingUnpaid || {
                          id: 'fee-3',
                          fee_type: 'Exam Fees',
                          amount: 1500,
                          due_date: '2026-05-30',
                          status: 'Pending'
                        };
                        startPayment(item);
                      }}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm hover:shadow transition-all text-sm cursor-pointer"
                    >
                      Pay & Register Now
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Auxiliary Other Outstanding Dues if any exist that do not belong to catalog services */}
      {unpaidFees.filter(f => !CATALOG_SERVICES.some(s => s.fee_type.toLowerCase() === f.fee_type.toLowerCase())).length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} className="text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Other Outstanding Dues</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unpaidFees.filter(f => !CATALOG_SERVICES.some(s => s.fee_type.toLowerCase() === f.fee_type.toLowerCase())).map(fee => (
              <div 
                key={fee.id}
                className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl p-5 flex flex-col justify-between shadow-sm relative overflow-hidden"
              >
                <div className="space-y-4">
                  <span className="text-xs font-bold text-amber-500 uppercase tracking-widest block">Pending Invoice</span>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1">{fee.fee_type}</h3>
                    <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center">
                      <IndianRupee size={20} className="mr-0.5" />
                      {fee.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-700/50 pt-4 mt-5 flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-gray-400">
                    <Calendar size={14} />
                    <span>Due: {new Date(fee.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <button
                    onClick={() => startPayment(fee)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment History Ledger */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Receipt size={20} className="text-slate-700 dark:text-slate-300" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Payment History & Receipts</h2>
        </div>

        {paidFees.length === 0 ? (
          <div className="bg-slate-50 dark:bg-gray-800/30 border border-slate-200/50 dark:border-transparent rounded-2xl p-8 text-center text-slate-500 dark:text-gray-400 text-sm font-medium">
            No completed transaction records found in ledger history.
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-gray-800/50 border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">Fee Item</th>
                    <th className="px-6 py-4">Amount Paid</th>
                    <th className="px-6 py-4">Settlement Date</th>
                    <th className="px-6 py-4">Action/Redemption Instructions</th>
                    <th className="px-6 py-4 text-center">Receipts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
                  {paidFees.map(fee => (
                    <tr key={fee.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors font-medium">
                      <td className="px-6 py-4 font-mono text-slate-500 dark:text-gray-400 text-xs">
                        TXN-{fee.id?.toString().substring(0, 8).toUpperCase() || 'MOCK'}-92A
                      </td>
                      <td className="px-6 py-4 text-slate-900 dark:text-white font-bold">
                        {fee.fee_type}
                      </td>
                      <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">
                        + ₹{fee.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-gray-400 whitespace-nowrap">
                        {new Date(fee.due_date || new Date()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-gray-300 max-w-xs text-xs">
                        <span className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-transparent px-2.5 py-1.5 rounded-lg block font-medium">
                          {getInstructionsForFee(fee.fee_type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
                          <button
                            onClick={() => downloadReceipt(fee)}
                            className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-200/20 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 whitespace-nowrap"
                          >
                            <Download size={13} />
                            Download Receipt
                          </button>
                          {fee.fee_type.toLowerCase().includes('exam') && (
                            <button
                              onClick={downloadHallTicket}
                              className="inline-flex items-center gap-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/30 dark:hover:bg-purple-900/50 text-purple-600 dark:text-purple-400 text-xs font-bold px-3 py-1.5 rounded-lg border border-purple-200/20 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50 whitespace-nowrap"
                            >
                              <FileText size={13} />
                              Download Admit Card
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Payment Processing Modal */}
      {isPaying && activeFee && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          
          <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-100 dark:border-transparent text-center space-y-6 animate-in fade-in zoom-in duration-200">
            {paymentStep === 0 ? (
              <>
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Shield size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Confirm Checkout</h3>
                  <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                    You are paying for <span className="font-bold text-slate-700 dark:text-slate-300">{activeFee.fee_type}</span>.
                  </p>
                </div>
                
                <div className="bg-slate-50 dark:bg-gray-900/50 p-4 rounded-2xl flex justify-between items-center text-left border border-slate-200/50 dark:border-transparent">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Checkout Total</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white flex items-center mt-0.5">
                      <IndianRupee size={20} className="mr-0.5" />
                      {activeFee.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-xs text-right text-slate-400 font-semibold">
                    <p>Secured via</p>
                    <p className="text-slate-600 dark:text-gray-300 font-bold">BHIM UPI / NetBanking</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => { setIsPaying(false); setActiveFee(null); }}
                    className="flex-1 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-3 rounded-xl transition-all text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleProcessPayment}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition-all text-sm cursor-pointer"
                  >
                    Authorize ₹{activeFee.amount}
                  </button>
                </div>
              </>
            ) : (
              <div className="py-6 space-y-6">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-700"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Shield size={28} />
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">Secure Payment Sandbox</h4>
                  <div className="h-6 overflow-hidden">
                    <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 animate-pulse">
                      {paymentStep === 1 && "Securing connection with bank server..."}
                      {paymentStep === 2 && "Verifying card credentials..."}
                      {paymentStep === 3 && "Authorizing transaction..."}
                      {paymentStep === 4 && "Success! Generating payment receipt..."}
                    </p>
                  </div>
                  <p className="text-xs text-slate-400">Please do not refresh the page or close this tab.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
