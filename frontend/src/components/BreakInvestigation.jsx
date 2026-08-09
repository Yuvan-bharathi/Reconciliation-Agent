import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, ChevronRight, Cpu, Search, Filter, AlertTriangle } from 'lucide-react';

const API_URL = 'http://localhost:8000/api';

const BreakInvestigation = () => {
  const [breaks, setBreaks] = useState([]);
  const [selectedBreak, setSelectedBreak] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isInvestigating, setIsInvestigating] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/breaks`)
      .then(res => res.json())
      .then(data => {
        setBreaks(data);
        if (data.length > 0) {
          handleSelectBreak(data[0]);
        }
      });
  }, []);

  const handleSelectBreak = (txn) => {
    setSelectedBreak(txn);
    setAiAnalysis(null);
    setIsInvestigating(true);
    
    setTimeout(() => {
      fetch(`${API_URL}/agent/investigate/${txn.transaction_id}`, { method: 'POST' })
        .then(res => res.json())
        .then(data => {
          setAiAnalysis(data.ai_analysis);
          setIsInvestigating(false);
        });
    }, 1500);
  };

  const handleApprove = () => {
    alert(`Success: Case created and assigned for ${selectedBreak.transaction_id}`);
    setBreaks(prev => prev.filter(b => b.transaction_id !== selectedBreak.transaction_id));
    setAiAnalysis(null);
    setSelectedBreak(null);
  };

  const getConfidenceColor = (score) => {
    if (score >= 95) return 'text-emerald-700 bg-emerald-100 border-emerald-200';
    if (score >= 85) return 'text-amber-700 bg-amber-100 border-amber-200';
    return 'text-rose-700 bg-rose-100 border-rose-200';
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-[#f4f7fb]">
      {/* Left Sidebar - List of Breaks */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col h-full shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Open Breaks</h2>
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search TXN ID..." 
              className="w-full bg-gray-50 text-gray-900 border border-gray-200 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-all"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {breaks.map((txn) => (
            <div 
              key={txn.transaction_id}
              onClick={() => handleSelectBreak(txn)}
              className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-blue-50/50 transition-colors ${selectedBreak?.transaction_id === txn.transaction_id ? 'bg-blue-50/80 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-blue-700">{txn.transaction_id}</span>
                <span className="text-sm font-bold text-gray-900">₹{txn.lms_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-rose-500 truncate w-3/4 font-medium">{txn.break_reason}</span>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Content - Investigation Details */}
      <div className="w-2/3 p-8 overflow-y-auto">
        {selectedBreak && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Break Investigation</h2>
                <p className="text-sm text-gray-500 mt-1">TXN: {selectedBreak.transaction_id}</p>
              </div>
              <div className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <AlertCircle size={14} /> Critical
              </div>
            </div>

            {/* Data Comparison Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-2xl p-5 relative overflow-hidden shadow-sm">
                <div className="text-xs font-bold text-gray-500 mb-1 tracking-wider uppercase">LMS System</div>
                <div className="text-xl font-bold text-gray-900 mb-2">₹{selectedBreak.lms_amount.toLocaleString()}</div>
                <div className="text-sm text-gray-500">{selectedBreak.transaction_date}</div>
                <div className="absolute top-0 right-0 p-3"><CheckCircle size={18} className="text-emerald-500" /></div>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-2xl p-5 relative shadow-sm">
                <div className="text-xs font-bold text-gray-500 mb-1 tracking-wider uppercase">Bank Statement</div>
                <div className="text-xl font-bold text-gray-900 mb-2">₹{selectedBreak.bank_amount?.toLocaleString() || 0}</div>
                <div className="text-sm text-gray-500">{selectedBreak.transaction_date}</div>
                {selectedBreak.bank_amount === selectedBreak.lms_amount ? (
                  <div className="absolute top-0 right-0 p-3"><CheckCircle size={18} className="text-emerald-500" /></div>
                ) : (
                  <div className="absolute top-0 right-0 p-3"><AlertCircle size={18} className="text-rose-500" /></div>
                )}
              </div>
              
              <div className="bg-white border border-gray-200 rounded-2xl p-5 relative shadow-sm">
                <div className="text-xs font-bold text-gray-500 mb-1 tracking-wider uppercase">General Ledger</div>
                <div className="text-xl font-bold text-gray-900 mb-2">
                  {selectedBreak.ledger_journal_id ? `₹${selectedBreak.lms_amount.toLocaleString()}` : 'Missing'}
                </div>
                <div className="text-sm text-gray-500">
                  {selectedBreak.ledger_journal_id || 'Not Posted'}
                </div>
                {selectedBreak.ledger_journal_id ? (
                  <div className="absolute top-0 right-0 p-3"><CheckCircle size={18} className="text-emerald-500" /></div>
                ) : (
                  <div className="absolute top-0 right-0 p-3"><AlertCircle size={18} className="text-rose-500" /></div>
                )}
              </div>
            </div>

            {/* AI Analysis Section */}
            <div className="mt-8 border border-indigo-100 bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-indigo-50/50 px-6 py-4 flex items-center gap-3 border-b border-indigo-100">
                <div className="p-2 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg shadow-md">
                  <Cpu size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 tracking-tight">AI Agent Analysis</h3>
                  <p className="text-indigo-600 font-medium text-xs">Automated break resolution proposal</p>
                </div>
              </div>
              
              <div className="p-6 min-h-[200px]">
                {isInvestigating ? (
                  <div className="flex flex-col items-center justify-center h-40 space-y-4">
                    <div className="flex gap-1.5">
                      <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }} className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }} className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-500 animate-pulse">Agent is investigating transaction matching rules...</p>
                  </div>
                ) : aiAnalysis ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div>
                      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Root Cause</div>
                      <div className="text-lg text-gray-900 font-bold flex items-center gap-2 bg-rose-50 p-3 rounded-lg border border-rose-100 inline-flex">
                        <AlertTriangle size={18} className="text-rose-500" />
                        {aiAnalysis.root_cause}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Explanation</div>
                      <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-200">
                        {aiAnalysis.explanation}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Recommended Action</div>
                        <p className="text-gray-900 font-bold">{aiAnalysis.recommendation}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Agent Confidence</div>
                        <div className={`px-3 py-1 rounded-full border text-sm font-bold inline-block ${getConfidenceColor(aiAnalysis.confidence)}`}>
                          {aiAnalysis.confidence}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </div>
              
              <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-200">
                <button 
                  onClick={() => alert('Break rejected.')}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors">
                  Reject
                </button>
                <button 
                  onClick={handleApprove}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2">
                  <CheckCircle size={16} /> Approve & Create Case
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default BreakInvestigation;
