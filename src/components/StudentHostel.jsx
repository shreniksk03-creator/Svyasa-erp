import React, { useState } from 'react';
import { QrCode, Building, CheckCircle } from 'lucide-react';

export default function StudentHostel() {
  const [activeTab, setActiveTab] = useState('overview');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-transparent">
                <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">Room Info</h3>
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                    <Building size={24} />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">Block B, Room 402</p>
                    <p className="text-sm text-slate-500 dark:text-gray-400">Non-AC, 2-Seater</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-transparent">
                <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">Warden Contact</h3>
                <p className="text-lg font-bold text-slate-900 dark:text-white">Mr. Ramesh Kumar</p>
                <p className="text-sm text-slate-500 dark:text-gray-400">Phone: +91 98765 43210</p>
                <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Available: 9:00 AM - 5:00 PM</p>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-transparent">
              <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">Today's Mess Menu</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 border border-slate-100 dark:border-transparent rounded-lg bg-slate-50 dark:bg-gray-800/50">
                  <p className="font-bold text-slate-900 dark:text-white mb-2">Breakfast</p>
                  <p className="text-sm text-slate-600 dark:text-gray-400">Idli, Vada, Sambar, Chutney, Tea/Coffee</p>
                </div>
                <div className="p-4 border border-slate-100 dark:border-transparent rounded-lg bg-slate-50 dark:bg-gray-800/50">
                  <p className="font-bold text-slate-900 dark:text-white mb-2">Lunch</p>
                  <p className="text-sm text-slate-600 dark:text-gray-400">Chapati, Rice, Dal Fry, Mixed Veg Curry, Curd</p>
                </div>
                <div className="p-4 border border-slate-100 dark:border-transparent rounded-lg bg-slate-50 dark:bg-gray-800/50">
                  <p className="font-bold text-slate-900 dark:text-white mb-2">Dinner</p>
                  <p className="text-sm text-slate-600 dark:text-gray-400">Puri, Chole, Pulao, Gulab Jamun</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'gatepass':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-transparent">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Request Outing</h3>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); showToast("✅ Gatepass requested. Pending Warden Approval."); }}>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1">Date/Time Out</label>
                  <input type="datetime-local" className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1">Expected Return</label>
                  <input type="datetime-local" className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-gray-300 mb-1">Reason</label>
                  <textarea rows="3" className="w-full bg-slate-50 dark:bg-gray-900 border border-slate-200 dark:border-transparent rounded-lg px-4 py-2 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" required></textarea>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                  Submit Request
                </button>
              </form>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-transparent flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Active Gatepass</h3>
              <p className="text-sm text-slate-500 dark:text-gray-400 mb-6">Approved for May 19, 2026 (4:00 PM - 8:00 PM)</p>
              <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-transparent">
                <QrCode size={120} className="text-slate-800 dark:text-slate-200 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-gray-400 mt-3 font-mono">ID: GP-2026-0519-88X</p>
              </div>
            </div>
          </div>
        );
      case 'maintenance':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Service Requests</h3>
              <button onClick={() => showToast("ℹ️ Inline form opening...")} className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-sm">
                + Raise New Ticket
              </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-slate-200 dark:border-transparent overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-transparent text-xs uppercase tracking-wider text-slate-500 dark:text-gray-400 font-bold">
                      <th className="p-4">Ticket ID</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Description</th>
                      <th className="p-4">Date</th>
                      <th className="p-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 text-sm font-mono text-slate-500 dark:text-gray-400">#TKT-4921</td>
                      <td className="p-4 text-sm font-bold text-slate-900 dark:text-white">Electrical</td>
                      <td className="p-4 text-sm text-slate-600 dark:text-gray-300">Fan regulator is broken.</td>
                      <td className="p-4 text-sm text-slate-500">May 10, 2026</td>
                      <td className="p-4 text-right">
                        <span className="bg-blue-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 font-bold text-xs px-3 py-1.5 rounded-full inline-block">Resolved</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 text-sm font-mono text-slate-500 dark:text-gray-400">#TKT-5012</td>
                      <td className="p-4 text-sm font-bold text-slate-900 dark:text-white">Plumbing</td>
                      <td className="p-4 text-sm text-slate-600 dark:text-gray-300">Leaking tap in bathroom.</td>
                      <td className="p-4 text-sm text-slate-500">May 18, 2026</td>
                      <td className="p-4 text-right">
                        <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 font-bold text-xs px-3 py-1.5 rounded-full inline-block">Pending</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 'fines':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Fines & Dues Ledger</h3>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-slate-200 dark:border-transparent overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-gray-900/50 border-b border-slate-200 dark:border-transparent text-xs uppercase tracking-wider text-slate-500 dark:text-gray-400 font-bold">
                      <th className="p-4">Description</th>
                      <th className="p-4">Date Added</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 text-sm font-bold text-slate-900 dark:text-white">Late Entry Fine</td>
                      <td className="p-4 text-sm text-slate-500">May 15, 2026</td>
                      <td className="p-4 text-sm font-bold text-red-600 dark:text-red-400">₹100</td>
                      <td className="p-4 text-center">
                        <span className="text-red-600 dark:text-red-400 font-bold text-xs">Unpaid</span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => showToast("🔄 Redirecting to payment gateway...")} className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 px-4 py-1.5 rounded-lg text-sm font-bold transition-colors">
                          Pay Now
                        </button>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 text-sm font-bold text-slate-900 dark:text-white">Room Key Replacement</td>
                      <td className="p-4 text-sm text-slate-500">Jan 10, 2026</td>
                      <td className="p-4 text-sm font-bold text-slate-600 dark:text-gray-400">₹250</td>
                      <td className="p-4 text-center">
                        <span className="text-green-600 dark:text-green-400 font-bold text-xs">Paid</span>
                      </td>
                      <td className="p-4 text-right">
                        <span className="text-slate-400 text-sm font-semibold">Done</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-gray-900 p-6 md:p-8 lg:p-12 transition-colors">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">My Hostel</h2>
        </div>

        {/* Tab Menu */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-transparent mb-6 overflow-x-auto pb-px">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'overview' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200'}`}
          >
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('gatepass')}
            className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'gatepass' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200'}`}
          >
            Gatepass
          </button>
          <button 
            onClick={() => setActiveTab('maintenance')}
            className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'maintenance' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200'}`}
          >
            Maintenance
          </button>
          <button 
            onClick={() => setActiveTab('fines')}
            className={`px-4 py-3 font-semibold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'fines' ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-slate-200'}`}
          >
            Fines & Dues
          </button>
        </div>

        {/* Dynamic Content */}
        {renderContent()}

      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in-up font-medium">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
