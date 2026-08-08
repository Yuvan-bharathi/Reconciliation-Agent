import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Home, Link as LinkIcon, AlertTriangle, Sparkles, 
  FileText, Menu, Search, Sun, Bell, ChevronDown, 
  Bot, ChevronRight, Settings
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import ReconciliationTable from './components/ReconciliationTable';
import BreakInvestigation from './components/BreakInvestigation';
import AICopilot from './components/AICopilot';
import Reports from './components/Reports';

const Topbar = ({ toggleSidebar }) => {
  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10 sticky top-0 shadow-sm">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors">
          <Menu size={20} />
        </button>
      </div>
      
      <div className="flex-1 max-w-xl px-6">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="w-full bg-gray-50 text-gray-800 border border-gray-200 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#155DFC]/20 focus:border-[#155DFC] transition-all"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="text-gray-500 hover:text-gray-800 transition-colors"><Sun size={20} /></button>
        <button className="text-gray-500 hover:text-gray-800 transition-colors relative">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">6</span>
        </button>
        <div className="w-px h-6 bg-gray-200 mx-2"></div>
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white font-semibold text-sm">TA</div>
          <div className="hidden md:block text-sm">
            <div className="font-semibold text-gray-800 leading-tight">Treasury Admin</div>
            <div className="text-xs text-gray-500">Finance Dept</div>
          </div>
          <ChevronDown size={16} className="text-gray-400" />
        </div>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', name: 'Dashboard', icon: <Home size={20} /> },
    { path: '/reconcile', name: 'Reconcile', icon: <LinkIcon size={20} /> },
    { path: '/breaks', name: 'Breaks', icon: <AlertTriangle size={20} /> },
    { path: '/copilot', name: 'AI Copilot', icon: <Sparkles size={20} /> },
    { path: '/reports', name: 'Reports', icon: <FileText size={20} /> },
    { path: '#', name: 'Alerts', icon: <Bell size={20} />, badge: 6 },
    { path: '#', name: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className={`${isOpen ? 'w-64' : 'w-20'} transition-all duration-300 ease-in-out bg-[#061334] text-white flex flex-col h-screen fixed z-20`}>
      <div className={`h-16 flex items-center ${isOpen ? 'px-6' : 'justify-center'}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#155DFC] flex items-center justify-center font-bold text-lg shrink-0 text-white shadow-lg shadow-[#155DFC]/30">AI</div>
          {isOpen && (
            <div>
              <h1 className="font-bold text-sm tracking-tight text-white whitespace-nowrap overflow-hidden">Finance AI Copilot</h1>
              <p className="text-[10px] text-[#A8B8D8]">Intelligent Reconciliation</p>
            </div>
          )}
        </div>
      </div>
      
      <nav className={`flex-1 ${isOpen ? 'px-4' : 'px-2'} py-6 space-y-1.5 overflow-hidden`}>
        {navItems.map((item, idx) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={idx}
              to={item.path}
              title={!isOpen ? item.name : undefined}
              className={`flex items-center justify-between ${isOpen ? 'px-4 py-3' : 'justify-center p-3'} rounded-xl transition-all border ${
                isActive 
                  ? 'bg-[#155DFC] hover:bg-[#2563EB] text-white border-[#60A5FA]/30 shadow-lg shadow-[#155DFC]/20' 
                  : 'text-[#A8B8D8] border-transparent hover:bg-[#071D46] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="shrink-0">{item.icon}</div>
                {isOpen && <span className="font-medium whitespace-nowrap text-sm">{item.name}</span>}
              </div>
              {isOpen && item.badge && (
                <span className="bg-[#7C3AED] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
              )}
            </Link>
          )
        })}
      </nav>
      
      {isOpen && (
        <div className="px-4 mb-4">
          <div className="bg-[#071D46] border border-[#155DFC]/20 rounded-2xl p-4 relative overflow-hidden shadow-inner">
            <div className="flex gap-3 mb-3 relative z-10">
              <div className="w-10 h-10 rounded-full bg-[#061334] flex items-center justify-center shrink-0 border border-[#155DFC]/30">
                <Bot size={20} className="text-[#60A5FA]" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">AI Copilot</h4>
                <p className="text-[10px] text-[#A8B8D8] leading-tight mt-0.5">Your intelligent finance assistant is ready to help!</p>
              </div>
            </div>
            <button className="w-full py-2 bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg text-xs font-semibold text-white flex items-center justify-between px-3 shadow-lg hover:shadow-xl transition-all relative z-10">
              Chat with AI <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      
      <div className={`p-4 border-t border-[#071D46] flex ${isOpen ? 'items-center justify-between' : 'justify-center'} overflow-hidden cursor-pointer hover:bg-[#071D46] transition-colors`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white font-semibold text-sm shrink-0" title={!isOpen ? "Treasury Admin" : undefined}>
            TA
          </div>
          {isOpen && (
            <div className="whitespace-nowrap">
              <div className="text-sm font-semibold text-white">Treasury Admin</div>
              <div className="text-xs text-[#64748B]">Finance Dept</div>
            </div>
          )}
        </div>
        {isOpen && <ChevronDown size={14} className="text-[#64748B]" />}
      </div>
    </div>
  );
};

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-[#f4f7fb] text-gray-800 font-sans overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} />
        <div className={`flex-1 flex flex-col ${isSidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300 ease-in-out`}>
          <Topbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/reconcile" element={<ReconciliationTable />} />
              <Route path="/breaks" element={<BreakInvestigation />} />
              <Route path="/copilot" element={<AICopilot />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
