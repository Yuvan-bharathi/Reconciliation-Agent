import React from 'react';
import { Download, FileText, CheckSquare, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const Reports = () => {
  return (
    <div className="p-8">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Reconciliation Reports</h2>
          <p className="text-slate-400 text-sm mt-1">Export summaries and view manual effort saved.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-[#1e293b] hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium border border-slate-700 transition-all flex items-center gap-2">
            <Download size={16} /> Excel
          </button>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-900/20 transition-all flex items-center gap-2">
            <Download size={16} /> PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-indigo-900/40 to-[#1e293b] border border-indigo-500/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4 text-indigo-400">
            <Clock size={24} />
            <h3 className="font-semibold text-lg">Manual Effort Saved</h3>
          </div>
          <div className="text-4xl font-bold text-white">42.5 hrs</div>
          <p className="text-sm text-indigo-300 mt-2">Estimated time saved this week</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-gradient-to-br from-emerald-900/40 to-[#1e293b] border border-emerald-500/20 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4 text-emerald-400">
            <CheckSquare size={24} />
            <h3 className="font-semibold text-lg">Auto-Reconciled</h3>
          </div>
          <div className="text-4xl font-bold text-white">96.8%</div>
          <p className="text-sm text-emerald-300 mt-2">12,031 transactions matched instantly</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#1e293b] border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4 text-slate-400">
            <FileText size={24} />
            <h3 className="font-semibold text-lg">Period</h3>
          </div>
          <div className="text-2xl font-bold text-white mt-1">01 Aug → 07 Aug</div>
          <p className="text-sm text-slate-400 mt-3">Fiscal Q3 2026</p>
        </motion.div>
      </div>

      <div className="bg-[#1e293b] rounded-xl border border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">Generated Reports</h3>
        </div>
        <div className="divide-y divide-slate-700/50">
          {[
            { name: 'Daily Reconciliation Summary', date: 'Today, 09:00 AM', size: '1.2 MB' },
            { name: 'Unmatched Breaks Escalation', date: 'Yesterday, 17:30 PM', size: '450 KB' },
            { name: 'Weekly Finance Review', date: '01 Aug 2026', size: '2.8 MB' },
          ].map((report, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between hover:bg-[#0f172a]/40 transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg"><FileText size={20} /></div>
                <div>
                  <h4 className="font-medium text-slate-200">{report.name}</h4>
                  <p className="text-sm text-slate-500">{report.date} • {report.size}</p>
                </div>
              </div>
              <button className="text-blue-400 hover:text-blue-300 text-sm font-medium px-4 py-2 rounded border border-blue-500/30 hover:bg-blue-500/10 transition-colors">
                Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;
