import React from 'react';
import { X, ShieldCheck, ShieldX, AlertTriangle, Clock, User, FileText, Code, CheckCircle, AlertCircle } from 'lucide-react';

export const LogDetailModal = ({ log, onClose }) => {
  if (!log) return null;

  const isBlocked = log.status === 'BLOCKED';
  const isFlagged = log.status === 'FLAGGED';

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className={`p-4 sm:p-5 flex items-center justify-between border-b ${
          isBlocked ? 'bg-rose-950/40 border-rose-800/40' : isFlagged ? 'bg-amber-950/30 border-amber-800/40' : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isBlocked ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : isFlagged ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isBlocked ? <ShieldX className="w-5 h-5" /> : isFlagged ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                Log Details: <span className="font-mono text-indigo-400">{log.id}</span>
              </h3>
              <p className="text-xs text-slate-400">Security Audit Payload Breakdown</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Status Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] uppercase font-mono text-slate-500 block">Status</span>
              <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded inline-block mt-1 ${
                isBlocked ? 'bg-rose-950 text-rose-400 border border-rose-800/50' : isFlagged ? 'bg-amber-950 text-amber-400 border border-amber-800/50' : 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
              }`}>
                {log.status}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] uppercase font-mono text-slate-500 block">Risk Score</span>
              <span className="text-sm font-bold text-slate-200 font-mono mt-0.5 block">
                {Math.round((log.riskScore || 0) * 100)}%
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] uppercase font-mono text-slate-500 block">Threat Type</span>
              <span className="text-xs font-medium text-indigo-300 mt-1 block truncate">
                {log.threatCategory || 'None'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[10px] uppercase font-mono text-slate-500 block">User ID</span>
              <span className="text-xs font-mono text-slate-300 mt-1 block truncate">
                {log.userId}
              </span>
            </div>
          </div>

          {/* Timestamp & User Info */}
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 bg-slate-900/40 p-3 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              Timestamp: <span className="text-slate-200 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-500" />
              User Name: <span className="text-slate-200">{log.userName || log.userId}</span>
            </span>
          </div>

          {/* Security Firewall Reason */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />
              Firewall Diagnostic Reason:
            </label>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
              {log.reason || 'No diagnostic message provided.'}
            </div>
          </div>

          {/* Full Prompt Content */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              Inspected Prompt Content:
            </label>
            <div className="p-4 rounded-xl bg-[#070b13] border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-wrap break-words leading-relaxed">
              {log.prompt}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
          >
            Close Payload View
          </button>
        </div>
      </div>
    </div>
  );
};
