import React, { useEffect, useState } from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line 
} from 'recharts';
import { 
  FileText, CheckCircle, ClipboardList, AlertTriangle, Sparkles, ChevronDown, Bot, ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { seedDatabase } from '../seedData';

const API_URL = 'http://localhost:8000/api';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  
  useEffect(() => {
    fetch(`${API_URL}/summary`)
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error("Error fetching summary", err));
  }, []);

  if (!summary) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

  const pieData = [
    { name: 'Matched', value: summary.matched, color: '#10b981' },
    { name: 'Breaks', value: summary.unmatched, color: '#f43f5e' }
  ];

  const priorityData = [
    { name: 'High Priority', value: summary.high_priority, color: '#f43f5e' },
    { name: 'Medium Priority', value: summary.medium_priority, color: '#f97316' },
    { name: 'Low Priority', value: summary.low_priority, color: '#3b82f6' },
  ];

  // Dummy data for sparklines
  const sparkData1 = [{v: 10},{v: 20},{v: 15},{v: 25},{v: 20},{v: 35}];
  const sparkData2 = [{v: 90},{v: 92},{v: 91},{v: 95},{v: 94},{v: 96.2}];
  const sparkData3 = [{v: 50},{v: 30},{v: 40},{v: 20},{v: 30},{v: 15}];
  const sparkData4 = [{v: 5},{v: 8},{v: 6},{v: 12},{v: 9},{v: 4}];

  const Sparkline = ({ data, color }) => (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Reconciliation Control Center</h2>
            <p className="text-gray-500 text-sm mt-0.5">Real-time overview of your transaction matching and AI break analysis.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={seedDatabase} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-lg font-semibold border border-gray-200 transition-all text-sm">
            Seed Firebase
          </button>
          <button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2">
            <Sparkles size={18} /> Run Reconciliation
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-gray-500 text-xs font-semibold mb-1">Total Transactions</h3>
                  <div className="text-2xl font-bold text-gray-900">{summary.total_transactions.toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-end mt-4">
              <div className="text-xs font-semibold text-blue-600">↗ 12% vs last month</div>
              <Sparkline data={sparkData1} color="#3b82f6" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <h3 className="text-gray-500 text-xs font-semibold mb-1">Auto Reconciled</h3>
                  <div className="text-2xl font-bold text-gray-900">{summary.auto_reconciled_pct}%</div>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-end mt-4">
              <div className="text-xs font-semibold text-emerald-600">↗ 0.5% vs last week</div>
              <Sparkline data={sparkData2} color="#10b981" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <h3 className="text-gray-500 text-xs font-semibold mb-1">Open Breaks</h3>
                  <div className="text-2xl font-bold text-gray-900">{summary.unmatched.toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-end mt-4">
              <div className="text-xs font-semibold text-amber-600">Avg Age: {summary.avg_break_age} Days</div>
              <Sparkline data={sparkData3} color="#f59e0b" />
            </div>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm h-full flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-8 -mt-8 blur-xl"></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-gray-500 text-xs font-semibold mb-1">Manual Effort Saved</h3>
                  <div className="text-2xl font-bold text-gray-900">{summary.manual_hours_saved.toLocaleString()} Hrs</div>
                </div>
              </div>
            </div>
            <div className="flex justify-between items-end mt-4 relative z-10">
              <div className="text-xs font-semibold text-red-600">Via AI Automation</div>
              <Sparkline data={sparkData4} color="#ef4444" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Donut Chart */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800">Reconciliation Status</h3>
            <button className="text-gray-400 hover:text-gray-600"><span className="text-xl leading-none">⋮</span></button>
          </div>
          
          <div className="flex items-center h-48 mb-6">
            <div className="w-1/2 h-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-gray-900">{summary.auto_reconciled_pct}%</span>
                <span className="text-xs font-semibold text-gray-500">Matched</span>
              </div>
            </div>
            
            <div className="w-1/2 flex flex-col gap-4 pl-4 border-l border-gray-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span className="text-sm font-semibold text-gray-700">Matched</span>
                </div>
                <div className="text-xs text-gray-500 ml-4">4,810 (96.2%)</div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  <span className="text-sm font-semibold text-gray-700">Breaks</span>
                </div>
                <div className="text-xs text-gray-500 ml-4">190 (3.8%)</div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
                <CheckCircle size={16} />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wide mb-0.5">Matched Value</div>
                <div className="font-bold text-gray-900 text-sm">₹98.45 Cr</div>
              </div>
            </div>
            
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-500 shadow-sm shrink-0">
                <AlertTriangle size={16} />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-rose-700 uppercase tracking-wide mb-0.5">Breaks Value</div>
                <div className="font-bold text-gray-900 text-sm">₹2.15 Cr</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-800">Breaks by Priority</h3>
            <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
              This Month <ChevronDown size={14} />
            </button>
          </div>
          
          <div className="h-48 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                  {priorityData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-auto">
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
              <div className="text-xs font-semibold text-rose-500 mb-1">High Priority</div>
              <div className="font-bold text-gray-900 text-lg mb-1">{summary.high_priority}</div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-medium">39.6% of total</span>
                <div className="w-10 h-4"><Sparkline data={[{v:2},{v:5},{v:3},{v:7},{v:5}]} color="#f43f5e" /></div>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
              <div className="text-xs font-semibold text-amber-500 mb-1">Medium Priority</div>
              <div className="font-bold text-gray-900 text-lg mb-1">{summary.medium_priority}</div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-medium">39.6% of total</span>
                <div className="w-10 h-4"><Sparkline data={[{v:4},{v:2},{v:6},{v:4},{v:5}]} color="#f59e0b" /></div>
              </div>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
              <div className="text-xs font-semibold text-blue-500 mb-1">Low Priority</div>
              <div className="font-bold text-gray-900 text-lg mb-1">{summary.low_priority}</div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-medium">20.8% of total</span>
                <div className="w-10 h-4"><Sparkline data={[{v:1},{v:3},{v:2},{v:4},{v:3}]} color="#3b82f6" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Table */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-rose-500" />
              <h3 className="font-bold text-gray-800">Recent Critical Breaks</h3>
            </div>
            <button className="text-sm font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
              View All
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="pb-3 font-semibold">Transaction ID</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">System</th>
                  <th className="pb-3 font-semibold">Reason</th>
                  <th className="pb-3 font-semibold">Priority</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 font-semibold text-gray-900">TXN-10293</td>
                  <td className="py-4 text-gray-600">20 May 2024</td>
                  <td className="py-4 text-gray-600">Disbursement</td>
                  <td className="py-4 font-semibold text-gray-900">₹5,00,000</td>
                  <td className="py-4 text-gray-600">Ledger</td>
                  <td className="py-4 text-gray-600">Amount Mismatch</td>
                  <td className="py-4"><span className="px-2 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-md">High</span></td>
                  <td className="py-4"><span className="px-2 py-1 bg-amber-50 text-amber-600 text-[10px] font-bold rounded-md border border-amber-200">Investigating</span></td>
                </tr>
                {/* Just one row to match the design's preview aesthetic */}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 shadow-lg shadow-indigo-900/20 text-white relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-indigo-200 mb-2">
              <Sparkles size={16} />
              <span className="font-semibold text-sm">AI Insight</span>
            </div>
            <p className="text-lg font-medium leading-tight mb-6">
              18 critical breaks detected that need immediate attention.
            </p>
          </div>
          
          <div className="relative z-10 flex items-end justify-between mt-auto">
            <button className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
              View Insights <ArrowRight size={16} />
            </button>
            <div className="w-20 h-20 -mb-2 -mr-2 bg-indigo-500/50 rounded-full flex items-center justify-center border-4 border-indigo-400/30">
               <Bot size={40} className="text-white" />
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default Dashboard;
