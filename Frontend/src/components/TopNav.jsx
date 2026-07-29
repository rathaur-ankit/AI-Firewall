import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Menu, Sparkles, LayoutDashboard } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useChat } from '../context/ChatContext';

export const TopNav = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { isAdminLoggedIn } = useAdminAuth();
  const { activeModel, setActiveModel } = useChat();

  const handleAdminClick = () => {
    if (isAdminLoggedIn) {
      navigate('/admin/logs');
    } else {
      navigate('/admin/login');
    }
  };

  return (
    <header className="h-14 border-b border-slate-800/80 bg-[#0d1322]/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden transition-colors"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-wide text-white">AI-FIREWALL</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <span className="text-[10px] text-slate-400 hidden sm:inline">LLM Security Proxy Active</span>
          </div>
        </div>
      </div>

      {/* Model Selector Pill */}
      <div className="hidden md:flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-full text-xs text-slate-300">
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
        <select
          value={activeModel}
          onChange={(e) => setActiveModel(e.target.value)}
          className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium text-xs"
        >
          <option value="gpt-4o-security-shield" className="bg-slate-900 text-white">GPT-4o (Firewall Shield)</option>
          <option value="claude-3-5-sonnet-guard" className="bg-slate-900 text-white">Claude 3.5 (Guardrail Pro)</option>
          <option value="llama-3-70b-firewall" className="bg-slate-900 text-white">Llama 3 (Secure Engine)</option>
        </select>
      </div>

      {/* Admin Action Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleAdminClick}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-rose-600/90 to-indigo-600/90 hover:from-rose-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 border border-white/10 transition-all transform hover:scale-[1.02] cursor-pointer"
        >
          {isAdminLoggedIn ? (
            <>
              <LayoutDashboard className="w-3.5 h-3.5 text-rose-200" />
              <span>Admin Dashboard</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-rose-200" />
              <span>Admin Login</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
