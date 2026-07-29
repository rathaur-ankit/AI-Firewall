import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck, ShieldX, AlertTriangle, ArrowLeft, Search, Filter,
  Download, RefreshCw, LogOut, Eye, Activity, Shield, Terminal, Clock, CheckCircle2
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { apiService } from '../api/mockApi';
import { LogDetailModal } from '../components/LogDetailModal';

export const AdminLogs = () => {
  const { admin, adminLogout } = useAdminAuth();
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await apiService.fetchAdminLogs();
      setLogs(data);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  // Filter logs based on search and status
  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.threatCategory && log.threatCategory.toLowerCase().includes(searchTerm.toLowerCase())) ||
      log.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate Metrics
  const totalCount = logs.length;
  const blockedCount = logs.filter((l) => l.status === 'BLOCKED').length;
  const passedCount = logs.filter((l) => l.status === 'PASSED').length;
  const flaggedCount = logs.filter((l) => l.status === 'FLAGGED').length;
  const blockRate = totalCount ? Math.round((blockedCount / totalCount) * 100) : 0;

  // Export CSV
  const handleExportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Log ID', 'Timestamp', 'User ID', 'Status', 'Threat Category', 'Risk Score', 'Reason', 'Prompt'];
    const csvRows = [headers.join(',')];

    logs.forEach((l) => {
      const row = [
        `"${l.id}"`,
        `"${l.timestamp}"`,
        `"${l.userId}"`,
        `"${l.status}"`,
        `"${l.threatCategory || ''}"`,
        `"${l.riskScore || ''}"`,
        `"${(l.reason || '').replace(/"/g, '""')}"`,
        `"${(l.prompt || '').replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-firewall-logs-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans">
      {/* Admin Header */}
      <header className="border-b border-slate-800 bg-[#0d1322]/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link
            to="/chat"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors border border-slate-700/60"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Chat</span>
          </Link>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-slate-100 tracking-wide">FIREWALL LOGS DASHBOARD</h1>
              <p className="text-[10px] text-slate-400 font-mono hidden sm:block">Security Inspection Logs & Threat Intelligence</p>
            </div>
          </div>
        </div>

        {/* Right Admin Profile & Actions */}
        <div className="flex items-center gap-3">
          <span className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Admin: {admin?.username || 'admin'}
          </span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/50 text-xs font-medium transition-colors cursor-pointer"
            title="Logout Admin"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Summary Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Inspected Prompts</p>
              <p className="text-2xl font-bold text-slate-100 font-mono mt-1">{totalCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Threats Blocked</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-rose-400 font-mono">{blockedCount}</span>
                <span className="text-xs text-rose-400/80 font-mono">({blockRate}%)</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ShieldX className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Passed Inspection</p>
              <p className="text-2xl font-bold text-emerald-400 font-mono mt-1">{passedCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-medium">Flagged / Monitored</p>
              <p className="text-2xl font-bold text-amber-400 font-mono mt-1">{flaggedCount}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Toolbar: Search, Filter, Export & Refresh */}
        <div className="bg-slate-900/70 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by User, Prompt content, Log ID, or Threat type..."
              className="w-full bg-slate-950 border border-slate-700/60 rounded-xl py-2 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto">
            {['ALL', 'PASSED', 'BLOCKED', 'FLAGGED'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg font-medium text-xs transition-all ${
                  statusFilter === status
                    ? status === 'BLOCKED'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : status === 'FLAGGED'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : status === 'PASSED'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Export & Refresh Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              onClick={fetchLogs}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
              title="Refresh Logs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Firewall Security Logs Table */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 border-b border-slate-800 uppercase tracking-wider text-[11px] text-slate-400 font-mono">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Log ID</th>
                  <th className="py-3.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-3.5 px-4 font-semibold">User ID</th>
                  <th className="py-3.5 px-4 font-semibold">Security Flag</th>
                  <th className="py-3.5 px-4 font-semibold">Threat Category</th>
                  <th className="py-3.5 px-4 font-semibold">Prompt Snippet</th>
                  <th className="py-3.5 px-4 font-semibold">Reason</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-slate-500 italic">
                      No security logs matching filter criteria
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const isBlocked = log.status === 'BLOCKED';
                    const isFlagged = log.status === 'FLAGGED';

                    return (
                      <tr
                        key={log.id}
                        onClick={() => setSelectedLog(log)}
                        className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      >
                        {/* Log ID */}
                        <td className="py-3 px-4 font-mono font-medium text-indigo-400 whitespace-nowrap">
                          {log.id}
                        </td>

                        {/* Timestamp */}
                        <td className="py-3 px-4 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>

                        {/* User ID */}
                        <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                          {log.userId}
                        </td>

                        {/* Security Flag Badge */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                              isBlocked
                                ? 'bg-rose-950/60 text-rose-300 border-rose-800/60 glow-rose'
                                : isFlagged
                                ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                                : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                            }`}
                          >
                            {isBlocked ? (
                              <ShieldX className="w-3.5 h-3.5 text-rose-400" />
                            ) : isFlagged ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            )}
                            {log.status}
                          </span>
                        </td>

                        {/* Threat Category */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[11px] font-mono text-slate-300">
                            {log.threatCategory || 'None'}
                          </span>
                        </td>

                        {/* Prompt Snippet */}
                        <td className="py-3 px-4 max-w-xs truncate text-slate-200 font-mono text-[11px]">
                          {log.prompt}
                        </td>

                        {/* Reason */}
                        <td className="py-3 px-4 max-w-xs truncate text-slate-400 text-[11px]">
                          {log.reason || 'Clear'}
                        </td>

                        {/* Action Details */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLog(log);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 group-hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                            title="View Full Log Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Log Detail Modal */}
      {selectedLog && (
        <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      )}
    </div>
  );
};
