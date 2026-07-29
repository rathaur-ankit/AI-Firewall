import React, { useState } from 'react';
import { User, Bot, Copy, Check, Shield } from 'lucide-react';
import { FirewallBadge } from './FirewallBadge';

export const MessageBubble = ({ message }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.sender === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to render code blocks or formatted text
  const renderContent = (text) => {
    if (!text) return null;
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const lang = lines[0].includes(' ') ? '' : lines[0];
        const code = lang ? lines.slice(1).join('\n') : lines.join('\n');

        return (
          <div key={idx} className="my-3 rounded-lg overflow-hidden border border-slate-800 bg-[#070a11]">
            <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 text-slate-400 text-xs font-mono border-b border-slate-800">
              <span>{lang || 'code'}</span>
              <button
                onClick={() => navigator.clipboard.writeText(code)}
                className="hover:text-white transition-colors flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
            <pre className="p-3 text-xs text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      return (
        <p key={idx} className="whitespace-pre-wrap leading-relaxed">
          {part}
        </p>
      );
    });
  };

  return (
    <div className={`py-4 px-4 sm:px-6 transition-colors ${isUser ? 'bg-transparent' : 'bg-slate-900/30 border-y border-slate-800/40'}`}>
      <div className="max-w-3xl mx-auto flex gap-4 items-start">
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white font-medium ${
          isUser ? 'bg-indigo-600 shadow-md shadow-indigo-600/20' : 'bg-gradient-to-tr from-cyan-600 to-emerald-500 shadow-md shadow-emerald-500/20'
        }`}>
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
        </div>

        {/* Content Body */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              {isUser ? 'You' : 'AI Security Proxy'}
            </span>
            <span className="text-[11px] text-slate-500 font-mono">{message.timestamp}</span>
          </div>

          <div className="text-sm text-slate-200 leading-relaxed font-sans">
            {renderContent(message.text)}
          </div>

          {/* Firewall Badge for Assistant Messages */}
          {!isUser && message.firewallStatus && (
            <FirewallBadge
              status={message.firewallStatus}
              threatCategory={message.threatCategory}
              riskScore={message.riskScore}
              reason={message.reason}
            />
          )}

          {/* Assistant Action Buttons */}
          {!isUser && (
            <div className="pt-1 flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="text-slate-500 hover:text-slate-300 text-xs flex items-center gap-1 transition-colors px-2 py-1 rounded hover:bg-slate-800/50"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
