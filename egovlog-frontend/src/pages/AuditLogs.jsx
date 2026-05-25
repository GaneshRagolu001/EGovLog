import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../api/axios";
import { ClipboardList, Search, RotateCcw, Filter, ChevronLeft, ChevronRight, Globe, Clock, Inbox } from "lucide-react";

const ACTION_COLORS = {
  created_user: "bg-severity-low/10 text-severity-low border-severity-low/15",
  updated_user_role: "bg-accent/10 text-accent border-accent/15",
  activated_user: "bg-severity-low/10 text-severity-low border-severity-low/15",
  deactivated_user: "bg-severity-critical/10 text-severity-critical border-severity-critical/15",
  exported_report: "bg-cyber-purple/10 text-cyber-purple border-cyber-purple/15",
  deleted_log: "bg-severity-critical/10 text-severity-critical border-severity-critical/15",
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ action: "", from: "", to: "" });
  const [applied, setApplied] = useState({});

  const fetchLogs = useCallback((params = {}, pg = 1) => {
    setLoading(true);
    const query = { ...params, page: pg };
    Object.keys(query).forEach((k) => !query[k] && delete query[k]);
    api.get("/audit-logs", { params: query }).then((res) => { setLogs(res.data.data ?? []); setMeta(res.data); }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchLogs(applied, page); }, [page, applied]);
  const handleApply = () => { setPage(1); setApplied({ ...filters }); };
  const handleReset = () => { setFilters({ action: "", from: "", to: "" }); setApplied({}); setPage(1); };

  return (
    <Layout title="Audit Trail">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border-subtle p-4 mb-4 bg-surface/20">
        <div className="flex items-center gap-2 mb-3"><Filter className="w-4 h-4 text-cyber-purple" /><p className="text-text-primary font-semibold text-sm">Filters</p></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" /><input type="text" placeholder="Filter by action..." value={filters.action} onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))} className="input-premium w-full pl-9 text-[12px] py-2" /></div>
          <input type="date" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} className="input-premium text-[12px] py-2" />
          <input type="date" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} className="input-premium text-[12px] py-2" />
          <div className="flex gap-2">
            <button onClick={handleApply} className="btn-primary flex-1 text-[11px] py-2 flex items-center justify-center gap-1"><Filter className="w-3 h-3" /> Apply</button>
            <button onClick={handleReset} className="text-text-muted hover:text-text-primary text-[11px] px-2 py-2 rounded-lg border border-border-subtle hover:bg-white/[0.03] transition-all flex items-center gap-1"><RotateCcw className="w-3 h-3" /></button>
          </div>
        </div>
      </motion.div>

      <div className="rounded-xl border border-border-subtle overflow-hidden bg-surface/20">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
          <div className="flex items-center gap-2"><ClipboardList className="w-3.5 h-3.5 text-cyber-purple" /><p className="text-text-primary font-semibold text-sm">{loading ? "Loading..." : `${meta?.total ?? 0} audit records`}</p></div>
        </div>

        {loading ? (
          <div className="p-4 space-y-2.5">{[...Array(8)].map((_, i) => <div key={i} className="flex items-center gap-3"><div className="skeleton w-6 h-6 rounded-full" /><div className="skeleton h-3.5 w-20 rounded" /><div className="skeleton h-5 w-24 rounded" /><div className="skeleton h-3.5 flex-1 rounded" /><div className="skeleton h-3.5 w-20 rounded" /><div className="skeleton h-3.5 w-28 rounded" /></div>)}</div>
        ) : logs.length === 0 ? (
          <div className="text-center py-14"><Inbox className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-30" /><p className="text-text-secondary text-sm">No audit records found</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead><tr>{["Admin", "Action", "Description", "IP Address", "Time"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyber-purple to-cyber-magenta flex items-center justify-center text-white text-[9px] font-bold shrink-0">{log.user?.name?.[0]?.toUpperCase() ?? "S"}</div>
                          <div><p className="text-text-primary text-[12px] font-medium">{log.user?.name ?? "System"}</p><p className="text-text-muted text-[9px]">{log.user?.email ?? ""}</p></div>
                        </div>
                      </td>
                      <td><span className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold border ${ACTION_COLORS[log.action] ?? "bg-surface text-text-muted border-border-subtle"}`}>{log.action}</span></td>
                      <td className="text-text-secondary text-[11px] max-w-xs"><p className="truncate">{log.description ?? "—"}</p></td>
                      <td><span className="text-text-muted text-[11px] font-mono flex items-center gap-1"><Globe className="w-2.5 h-2.5" /> {log.ip_address ?? "—"}</span></td>
                      <td className="text-text-muted text-[11px] whitespace-nowrap"><span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {new Date(log.created_at).toLocaleString()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && meta.last_page > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border-subtle">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="text-text-muted hover:text-text-primary text-[11px] font-medium px-2 py-1 rounded-md hover:bg-white/[0.03] transition-all disabled:opacity-30 flex items-center gap-1"><ChevronLeft className="w-3 h-3" /> Previous</button>
                <span className="text-text-muted text-[11px]">Page {meta.current_page} of {meta.last_page}</span>
                <button disabled={page === meta.last_page} onClick={() => setPage((p) => p + 1)} className="text-text-muted hover:text-text-primary text-[11px] font-medium px-2 py-1 rounded-md hover:bg-white/[0.03] transition-all disabled:opacity-30 flex items-center gap-1">Next <ChevronRight className="w-3 h-3" /></button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
