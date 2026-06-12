import React, { useState } from 'react';
import { BookOpen, Key, Info, HelpCircle, FileText, ChevronDown, ChevronUp, AlertCircle, ArrowRight } from 'lucide-react';

export default function CampusGuidelines({ setActiveTab, setIsSupportOpen }) {
  const [openSection, setOpenSection] = useState('lost-id');

  const toggleSection = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  return (
    <div className="flex-1 overflow-y-auto pt-24 pb-lg px-md md:px-lg max-w-[1440px] mx-auto w-full relative space-y-8">
      {/* Top Header Section */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-2">
          <BookOpen size={14} />
          Student Handbook & Regulation
        </span>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Campus Standard Operating Procedures (SOP)
        </h1>
        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">
          Detailed guidelines, workflows, and regulatory protocols for all university academic and residential departments.
        </p>
      </div>

      {/* Grid containing Guidelines Accordion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Accordion List (Left Column 2/3 wide) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Section 1: Lost ID Card Recovery Workflow */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
            <button
              onClick={() => toggleSection('lost-id')}
              className="w-full flex justify-between items-center p-5 text-left focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Key size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">SOP-01: Lost ID Card Recovery Workflow</h3>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">Step-by-step workflow for credential replacement</p>
                </div>
              </div>
              {openSection === 'lost-id' ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
            </button>

            {openSection === 'lost-id' && (
              <div className="p-5 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50/30 dark:bg-gray-800/20 space-y-4 animate-in slide-in-from-top-2 duration-200">
                <div className="relative border-l-2 border-blue-500 dark:border-blue-400 pl-6 ml-3 space-y-6">
                  
                  {/* Step 1 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-blue-600 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[10px] text-white font-bold">1</span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Raise Official Support Ticket</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 font-medium leading-relaxed">
                      Report the loss to the Administrative Office by raising a digital support ticket under the <span className="font-semibold text-slate-700 dark:text-slate-300">Finance & Accounts</span> department. Specify your register number and card details.
                    </p>
                    <button
                      onClick={() => setIsSupportOpen(true)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      <span>Open Support Ticket Drawer</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>

                  {/* Step 2 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-blue-600 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[10px] text-white font-bold">2</span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Clear Tag Replacement Fee</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 font-medium leading-relaxed">
                      An ID Card Tag replacement fee of <span className="font-bold text-slate-700 dark:text-slate-200">₹100</span> will be dynamically added to your student financials account. Pay this outstanding balance in the portal.
                    </p>
                    <button
                      onClick={() => setActiveTab('My Fees')}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      <span>Go to Financials Portal</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>

                  {/* Step 3 */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-blue-600 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[10px] text-white font-bold">3</span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Physical Collection at Admin Block</h4>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 font-medium leading-relaxed">
                      Visit the Administrative Block, <span className="font-semibold text-slate-700 dark:text-slate-300">Floor 1, Window 3</span> with a digital receipt of your paid replacement fee to verify credentials and collect your new high-security smart ID card.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Medical Leave & Absences Policy */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
            <button
              onClick={() => toggleSection('medical-leave')}
              className="w-full flex justify-between items-center p-5 text-left focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">SOP-02: Medical Leave & Attendance Regularization</h3>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">Rules regarding sick leaves and recovery steps</p>
                </div>
              </div>
              {openSection === 'medical-leave' ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
            </button>

            {openSection === 'medical-leave' && (
              <div className="p-5 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50/30 dark:bg-gray-800/20 space-y-4 animate-in slide-in-from-top-2 duration-200">
                <p className="text-sm text-slate-600 dark:text-gray-300 font-medium leading-relaxed">
                  Medical leaves are granted in cases of serious illness or hospitalization. All medical leaves must be verified through the student leave application center within 3 business days of returning to classes.
                </p>
                <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-xl p-4 text-xs font-semibold flex gap-2 border border-blue-100 dark:border-transparent">
                  <Info size={16} className="shrink-0 text-blue-600 dark:text-blue-400" />
                  <p>Attendance is automatically updated to "Excused / Present" upon successful teacher approval of the submitted medical certificate.</p>
                </div>
                <button
                  onClick={() => setActiveTab('Medical Leave')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <span>Go to Leave Application</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Section 3: Hostel Gatepass & Night Out Rules */}
          <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-transparent rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
            <button
              onClick={() => toggleSection('hostel-gatepass')}
              className="w-full flex justify-between items-center p-5 text-left focus:outline-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">SOP-03: Hostel Residential Gatepass Guidelines</h3>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">Rules regarding curfew and night outings</p>
                </div>
              </div>
              {openSection === 'hostel-gatepass' ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
            </button>

            {openSection === 'hostel-gatepass' && (
              <div className="p-5 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50/30 dark:bg-gray-800/20 space-y-4 animate-in slide-in-from-top-2 duration-200">
                <p className="text-sm text-slate-600 dark:text-gray-300 font-medium leading-relaxed">
                  The standard hostel curfew is <span className="font-bold text-slate-800 dark:text-white">8:30 PM</span>. For temporary outings beyond this threshold, a digital Gatepass must be obtained through the S-VYASA Hostel Administration module.
                </p>
                <ul className="list-disc pl-5 text-xs text-slate-500 dark:text-gray-400 space-y-2 font-medium">
                  <li>Standard Outings: Submit request 4 hours in advance.</li>
                  <li>Overnight Stays: Requires parent confirmation via verification call or mail.</li>
                  <li>Curfew violations will automatically alert the Chief Warden and trigger disciplinary notices.</li>
                </ul>
                <button
                  onClick={() => setActiveTab('My Hostel')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <span>Go to Hostel Center</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Support Sidebar (Right Column 1/3 wide) */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-slate-850 dark:from-slate-800 dark:to-slate-900 text-white rounded-2xl p-6 space-y-6 shadow-md border border-slate-800/50">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center">
                <HelpCircle size={20} />
              </div>
              <h3 className="font-bold text-lg">Still need assistance?</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Our support team is online and ready to resolve your disputes, queries, or administrative holds.
              </p>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-4 text-xs font-semibold text-slate-300">
              <div className="flex justify-between">
                <span>Administrative Block:</span>
                <span className="text-white">Floor 1, Room 102</span>
              </div>
              <div className="flex justify-between">
                <span>Finance Helpdesk:</span>
                <span className="text-white">finance@svyasa.edu.in</span>
              </div>
              <div className="flex justify-between">
                <span>Curfew Helpdesk:</span>
                <span className="text-white">+91 80 2628 7210</span>
              </div>
            </div>

            <button
              onClick={() => setIsSupportOpen(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-sm text-sm transition-colors cursor-pointer"
            >
              Contact IT Support Helpdesk
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
