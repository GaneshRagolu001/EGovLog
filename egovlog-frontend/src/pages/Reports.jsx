import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import Layout from "../components/Layout";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { BarChart3, Calendar, Download, Loader2, FileText, AlertTriangle, ShieldAlert, Server, TrendingUp } from "lucide-react";

const SEVERITY_COLORS = { CRITICAL: "#ff3b5c", HIGH: "#ff7b3b", MEDIUM: "#fbbf24", LOW: "#34d399" };
const PIE_COLORS = ["#38bdf8", "#ff3b5c", "#fbbf24", "#34d399", "#a78bfa", "#22d3ee", "#ff7b3b", "#84cc16"];
const tooltipStyle = { backgroundColor: "rgba(10,22,40,0.95)", border: "1px solid rgba(56,189,248,0.12)", borderRadius: "10px", color: "#f0f6fc", boxShadow: "0 8px 24px -8px rgba(0,0,0,0.5)", padding: "8px 12px", fontSize: "11px" };

function StatCard({ label, value, color, icon: Icon, delay = 0 }) {
  const colors = {
    red:    { bg: "from-severity-critical/8 to-transparent", border: "border-severity-critical/12", text: "text-severity-critical", iconBg: "bg-severity-critical/10" },
    orange: { bg: "from-severity-high/8 to-transparent",     border: "border-severity-high/12",     text: "text-severity-high",     iconBg: "bg-severity-high/10"     },
    yellow: { bg: "from-severity-medium/8 to-transparent",   border: "border-severity-medium/12",   text: "text-severity-medium",   iconBg: "bg-severity-medium/10"   },
    green:  { bg: "from-severity-low/8 to-transparent",      border: "border-severity-low/12",      text: "text-severity-low",      iconBg: "bg-severity-low/10"     },
    blue:   { bg: "from-accent/8 to-transparent",            border: "border-accent/12",            text: "text-accent-bright",     iconBg: "bg-accent/10"           },
  };
  const c = colors[color] ?? colors.blue;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className={`rounded-xl border ${c.border} p-3 bg-gradient-to-br ${c.bg}`}>
      <div className="flex items-center justify-between mb-1.5"><p className="text-text-muted text-[9px] font-semibold uppercase tracking-wider">{label}</p><div className={`w-6 h-6 rounded-md ${c.iconBg} flex items-center justify-center`}><Icon className={`w-3 h-3 ${c.text}`} /></div></div>
      <p className={`text-xl font-bold ${c.text}`}>{value ?? 0}</p>
    </motion.div>
  );
}

export default function Reports() {
  const { hasPermission } = useAuth();
  const today = new Date().toISOString().split("T")[0];
  const thirtyAgo = new Date(Date.now() - 30 * 864e5).toISOString().split("T")[0];
  const [from, setFrom] = useState(thirtyAgo);
  const [to, setTo] = useState(today);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportFilters, setExportFilters] = useState({ level: "", classification: "", severity: "" });

  const fetchSummary = () => { setLoading(true); api.get("/reports/summary", { params: { from, to } }).then((res) => setSummary(res.data)).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { fetchSummary(); }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = { from, to, ...exportFilters }; Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get("/reports/export", { params, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a"); a.href = url; a.setAttribute("download", `egovlog_report_${from}_to_${to}.csv`); document.body.appendChild(a); a.click(); a.remove(); window.URL.revokeObjectURL(url);
    } catch { alert("Export failed."); } finally { setExporting(false); }
  };

  const severityData = summary?.by_severity ? Object.entries(summary.by_severity).map(([name, value]) => ({ name, value })) : [];
  const levelData = summary?.by_level ? Object.entries(summary.by_level).map(([name, value]) => ({ name, value })) : [];

  return (
    <Layout title="Reports & Analytics">
      {/* Date Range */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border-subtle p-4 mb-4 bg-surface/20">
        <div className="flex items-center gap-2 mb-3"><Calendar className="w-4 h-4 text-accent" /><p className="text-text-primary font-semibold text-sm">Report Period</p></div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5"><label className="text-text-muted text-[11px]">From:</label><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-premium py-1.5 text-[11px]" /></div>
          <div className="flex items-center gap-1.5"><label className="text-text-muted text-[11px]">To:</label><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-premium py-1.5 text-[11px]" /></div>
          <button onClick={fetchSummary} className="btn-primary text-[11px] py-1.5 px-3 flex items-center gap-1.5"><BarChart3 className="w-3 h-3" /> Generate</button>
        </div>
      </motion.div>

      {loading ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">{[...Array(5)].map((_, i) => <div key={i} className="rounded-xl border border-border-subtle p-3 bg-surface/20 h-20"><div className="skeleton h-2.5 w-14 mb-2 rounded" /><div className="skeleton h-6 w-10 rounded" /></div>)}</div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{[...Array(2)].map((_, i) => <div key={i} className="rounded-xl border border-border-subtle p-4 bg-surface/20 h-56"><div className="skeleton h-3.5 w-20 mb-3 rounded" /><div className="skeleton h-40 w-full rounded-lg" /></div>)}</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-4">
            <StatCard label="Total Logs" value={summary?.total} color="blue" icon={FileText} delay={0} />
            <StatCard label="Critical" value={summary?.by_severity?.CRITICAL} color="red" icon={AlertTriangle} delay={0.04} />
            <StatCard label="High" value={summary?.by_severity?.HIGH} color="orange" icon={ShieldAlert} delay={0.08} />
            <StatCard label="Medium" value={summary?.by_severity?.MEDIUM} color="yellow" icon={TrendingUp} delay={0.12} />
            <StatCard label="Low" value={summary?.by_severity?.LOW} color="green" icon={FileText} delay={0.16} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-xl border border-border-subtle p-4 bg-surface/20">
              <div className="flex items-center gap-2 mb-3"><AlertTriangle className="w-4 h-4 text-severity-critical" /><p className="text-text-primary font-semibold text-sm">By Severity</p></div>
              <ResponsiveContainer width="100%" height={180}><BarChart data={severityData}><CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.04)" /><XAxis dataKey="name" tick={{ fill: "#4a5e80", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#4a5e80", fontSize: 10 }} axisLine={false} tickLine={false} width={30} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="value" radius={[4, 4, 0, 0]}>{severityData.map((e, i) => <Cell key={i} fill={SEVERITY_COLORS[e.name] ?? "#64748b"} />)}</Bar></BarChart></ResponsiveContainer>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-xl border border-border-subtle p-4 bg-surface/20">
              <div className="flex items-center gap-2 mb-3"><BarChart3 className="w-4 h-4 text-accent" /><p className="text-text-primary font-semibold text-sm">By Log Level</p></div>
              <ResponsiveContainer width="100%" height={180}><BarChart data={levelData}><CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.04)" /><XAxis dataKey="name" tick={{ fill: "#4a5e80", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#4a5e80", fontSize: 10 }} axisLine={false} tickLine={false} width={30} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="value" radius={[4, 4, 0, 0]}>{levelData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <div className="rounded-xl border border-border-subtle overflow-hidden bg-surface/20">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle"><BarChart3 className="w-3.5 h-3.5 text-cyber-purple" /><p className="text-text-primary font-semibold text-sm">By Classification</p></div>
              <div className="divide-y divide-border-subtle">
                {(summary?.by_classification ?? []).map((row, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.01] transition-colors">
                    <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} /><span className="text-text-secondary text-[12px]">{row.classification}</span></div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-20 bg-surface/40 rounded-full h-1"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (row.count / (summary?.total || 1)) * 100)}%` }} transition={{ delay: 0.2 + i * 0.04, duration: 0.4 }} className="h-1 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} /></div>
                      <span className="text-text-primary font-bold text-[12px] w-6 text-right">{row.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-border-subtle overflow-hidden bg-surface/20">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle"><Server className="w-3.5 h-3.5 text-accent" /><p className="text-text-primary font-semibold text-sm">Top Servers</p></div>
              <div className="divide-y divide-border-subtle">
                {(summary?.top_servers ?? []).length === 0 ? <p className="text-text-muted text-[12px] text-center py-8">No data</p> : (summary?.top_servers ?? []).map((s, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.01] transition-colors">
                    <div className="flex items-center gap-2"><span className="w-5 h-5 rounded bg-surface text-text-muted text-[10px] flex items-center justify-center font-bold border border-border-subtle">{i + 1}</span><span className="text-text-secondary text-[12px]">{s.server}</span></div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-20 bg-surface/40 rounded-full h-1"><motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (s.count / (summary?.top_servers?.[0]?.count || 1)) * 100)}%` }} transition={{ delay: 0.25 + i * 0.04, duration: 0.4 }} className="h-1 rounded-full bg-accent" /></div>
                      <span className="text-text-primary font-bold text-[12px] w-6 text-right">{s.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {hasPermission("export reports") && (
            <div className="rounded-xl border border-border-subtle p-4 bg-surface/20">
              <div className="flex items-center gap-2 mb-4"><Download className="w-4 h-4 text-severity-low" /><p className="text-text-primary font-semibold text-sm">Export CSV Report</p></div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 mb-3">
                <select value={exportFilters.level} onChange={(e) => setExportFilters((f) => ({ ...f, level: e.target.value }))} className="input-premium text-[11px] py-1.5"><option value="">All Levels</option>{["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"].map((l) => <option key={l} value={l}>{l}</option>)}</select>
                <select value={exportFilters.severity} onChange={(e) => setExportFilters((f) => ({ ...f, severity: e.target.value }))} className="input-premium text-[11px] py-1.5"><option value="">All Severities</option>{["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((s) => <option key={s} value={s}>{s}</option>)}</select>
                <select value={exportFilters.classification} onChange={(e) => setExportFilters((f) => ({ ...f, classification: e.target.value }))} className="input-premium text-[11px] py-1.5"><option value="">All Categories</option>{["Security", "Authentication", "Database", "Network", "Performance", "Infrastructure", "API", "Informational"].map((c) => <option key={c} value={c}>{c}</option>)}</select>
                <button onClick={handleExport} disabled={exporting} className="btn-primary text-[11px] py-1.5 flex items-center justify-center gap-1.5 disabled:opacity-50">{exporting ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Exporting...</> : <><Download className="w-3.5 h-3.5" /> Download CSV</>}</button>
              </div>
              <p className="text-text-muted text-[10px]">Exports up to 5,000 logs for {from} → {to} with applied filters.</p>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
