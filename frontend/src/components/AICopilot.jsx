import React, { useState } from 'react';
import { Bot, User, Send } from 'lucide-react';
import { motion } from 'framer-motion';

const AICopilot = () => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your Reconciliation Copilot. How can I help you investigate today?' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsgs = [...messages, { role: 'user', content: input }];
    setMessages(newMsgs);
    setInput('');

    // Mock AI response
    setTimeout(() => {
      let aiResponse = "I'm analyzing the data. ";
      
      if (input.toLowerCase().includes('critical') || input.toLowerCase().includes('high priority')) {
        aiResponse = "I found 18 critical breaks. 7 are amount mismatches, 5 are duplicate transactions, 4 have date mismatches, and 2 have missing ledger entries. Would you like me to prioritize them?";
      } else {
        aiResponse = "I can help with that. Please navigate to the Breaks tab if you'd like me to investigate a specific transaction.";
      }
      
      setMessages([...newMsgs, { role: 'ai', content: aiResponse }]);
    }, 1000);
  };

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">AI Copilot</h2>
        <p className="text-slate-400 text-sm mt-1">Chat with your agent to query reconciliation data.</p>
      </div>

      <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden flex flex-col max-w-4xl">
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((msg, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={idx} 
              className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-indigo-600'}`}>
                {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-[#0f172a] text-slate-300 border border-slate-700 rounded-tl-sm'}`}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="p-4 bg-[#0f172a] border-t border-slate-700">
          <form onSubmit={handleSend} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about breaks, request reports, or find anomalies..." 
              className="w-full bg-[#1e293b] text-white border border-slate-700 rounded-full pl-6 pr-12 py-3 focus:outline-none focus:border-blue-500 shadow-inner"
            />
            <button 
              type="submit" 
              className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AICopilot;
