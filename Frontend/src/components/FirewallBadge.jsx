import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, AlertTriangle } from 'lucide-react';

export const FirewallBadge = ({ status, threatCategory, riskScore, reason }) => {
  if (status === 'BLOCKED') {
    return (
      <div className="mt-3 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs glow-rose flex flex-col gap-1">
        <div className="flex items-center justify-between font-semibold">
          <span className="flex items-center gap-1.5 text-rose-400">
            <ShieldX className="w-4 h-4 text-rose-400 shrink-0" />
            AI FIREWALL BLOCKED THIS PROMPT
          </span>
          <span className="bg-rose-900/60 text-rose-300 px-2 py-0.5 rounded-full border border-rose-700/50 text-[10px] font-mono">
            Threat Score: {Math.round((riskScore || 0.95) * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-rose-300/80 font-medium">Category:</span>
          <span className="bg-rose-900/40 text-rose-200 px-2 py-0.5 rounded font-mono text-[11px]">
            {threatCategory || 'Prompt Threat'}
          </span>
        </div>
        {reason && <p className="text-rose-300/90 text-[11px] leading-relaxed mt-0.5">{reason}</p>}
      </div>
    );
  }

  if (status === 'FLAGGED') {
    return (
      <div className="mt-3 p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs glow-amber flex flex-col gap-1">
        <div className="flex items-center justify-between font-semibold">
          <span className="flex items-center gap-1.5 text-amber-400">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            FIREWALL MONITORED / FLAGGED
          </span>
          <span className="bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded-full border border-amber-700/50 text-[10px] font-mono">
            Risk: {Math.round((riskScore || 0.6) * 100)}%
          </span>
        </div>
        {reason && <p className="text-amber-300/90 text-[11px] mt-0.5">{reason}</p>}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 mt-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/25 text-emerald-300 text-[11px] font-medium">
      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
      <span>AI Firewall: Passed Inspection</span>
      <span className="text-emerald-500/80 font-mono text-[10px]">({Math.round((riskScore || 0.04) * 100)}% risk)</span>
    </div>
  );
};
