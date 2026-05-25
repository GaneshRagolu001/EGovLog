import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import Layout from "../components/Layout";
import api from "../api/axios";
import {
  FileText, AlertTriangle, Server, Bell, ShieldAlert,
  Lock, Database, Megaphone, Brain, TrendingUp, Zap, Activity,
  ArrowUpRight, ArrowDownRight, Minus,
} from "lucide-react";

/* ── Tooltip Style ── */
const tooltipStyle = {
  backgroundColor: "rgba(4, 8, 16, 0.97)",
  border: "1px solid rgba(77,166,255,0.12)",
  borderRadius: "10px",
  color: "#eef4ff",
  boxShadow: "0 12px 40px -8px rgba(0,0,0,0.7)",
  padding: "10px 14px",
  fontSize: "11px",
  fontFamily: "'Space Grotesk', sans-serif",
};

/* ── Stat Card ── */
function StatCard({ label, value, icon: Icon, color, sub, trend, delay = 0 }) {
  const c = {
    blue:   { text: "text-accent-bright",     bg: "bg-accent/8",           border: "border-accent/10",          glow: "rgba(77,166,255,0.15)"   },
    red:    { text: "text-severity-critical",  bg: "bg-severity-critical/8",border: "border-severity-critical/12",glow: "rgba(255,34,68,0.15)"    },
    yellow: { text: "text-severity-medium",    bg: "bg-severity-medium/8",  border: "border-severity-medium/12", glow: "rgba(255,204,0,0.12)"    },
    green:  { text: "text-neon-green",         bg: "bg-neon-green/6",       border: "border-neon-green/10",      glow: "rgba(0,255,136,0.12)"    },
    purple: { text: "text-neon-purple",        bg: "bg-neon-purple/8",      border: "border-neon-purple/12",     glow: "rgba(179,107,255,0.12)"  },
    cyan:   { text: "text-neon-cyan",          bg: "bg-neon-cyan/6",        border: "border-neon-cyan/10",       glow: "rgba(0,245,255,0.12)"    },
  }[color] ?? { text: "text-accent-bright", bg: "bg-accent/8", border: "border-accent/10", glow: "rgba(77,166,255,0.15)" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`stat-card border ${c.border} group`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="section-label mb-2 truncate">{label}</p>
          <p className={`text-4xl font-bold tracking-tight truncate ${c.text}`}>{value ?? "—"}</p>
          {sub && <p className="text-text-muted text-[10px] mt-1.5 truncate">{sub}</p>}
        </div>
        <div className={`w-9 h-9 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
          <Icon className={c.text} size={16} />
        </div>
      </div>
      {trend !== undefined && (
        <div className="flex items-center gap-1 mt-3">
          {trend > 0 ? <ArrowUpRight size={11} className="text-severity-critical" /> :
           trend < 0 ? <ArrowDownRight size={11} className="text-neon-green" /> :
           <Minus size={11} className="text-text-muted" />}
          <span className={`text-[10px] font-medium ${trend > 0 ? "text-severity-critical" : trend < 0 ? "text-neon-green" : "text-text-muted"}`}>
            {trend > 0 ? "+" : ""}{trend}% vs yesterday
          </span>
        </div>
      )}
    </motion.div>
  );
}

/* ── Severity Badge ── */
function SeverityBadge({ severity }) {
  const cls = {
    CRITICAL: "badge-critical", HIGH: "badge-high",
    MEDIUM: "badge-medium",     LOW: "badge-low",
  }[severity] ?? "badge-info";
  return <span className={`badge ${cls}`}>{severity}</span>;
}

/* ── Skeleton ── */
function DashboardSkeleton() {
  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-xl border border-border-subtle p-5 bg-surface/30">
            <div className="skeleton h-2.5 w-16 mb-3 rounded" />
            <div className="skeleton h-7 w-14 mb-2 rounded" />
            <div className="skeleton h-2 w-20 rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-border-subtle p-5 bg-surface/30 h-72">
          <div className="skeleton h-4 w-28 mb-4 rounded" />
          <div className="skeleton h-52 w-full rounded-xl" />
        </div>
        <div className="rounded-xl border border-border-subtle p-5 bg-surface/30 h-72">
          <div className="skeleton h-4 w-20 mb-4 rounded" />
          <div className="skeleton h-44 w-44 mx-auto rounded-full" />
        </div>
      </div>
    </Layout>
  );
}

/* ── PIE Colors ── */
const PIE_COLORS = ["#ff2244", "#ff6b35", "#ffcc00", "#00ff88", "#4da6ff", "#b36bff", "#00f5ff", "#ff3cac"];

/* ── Main Component ── */
export default function Dashboard() {
  const [overview, setOverview]             = useState(null);
  const [trends, setTrends]                 = useState([]);
  const [weekly, setWeekly]                 = useState([]);
  const [classification, setClassification] = useState([]);
  const [loading, setLoading]               = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/overview"),
      api.get("/dashboard/trends"),
      api.get("/dashboard/weekly"),
      api.get("/dashboard/classification"),
    ])
      .then(([ov, tr, wk, cl]) => {
        setOverview(ov.data);
        setTrends(tr.data);
        setWeekly(wk.data);
        setClassification(cl.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats      = overview?.stats ?? {};
  const recent     = overview?.recent_critical ?? [];
  const severity   = overview?.severity ?? [];
  const aiSummary  = overview?.ai_summary ?? {};

  return (
    <Layout title="Dashboard">

      {/* ── AI Summary Banner ── */}
      {aiSummary.status && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 rounded-xl border border-neon-green/15 p-4 bg-gradient-to-r from-neon-green/[0.04] via-neon-green/[0.02] to-transparent relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-green/30 to-transparent" />
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-neon-green/8 border border-neon-green/15 flex items-center justify-center shrink-0">
              <Brain size={16} className="text-neon-green" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 mb-1.5">
                <p className="text-text-primary font-semibold text-[13px]">AI Security Analysis</p>
                <span className="badge badge-low text-[9px] px-1.5">AUTO</span>
                <span className="badge badge-info text-[9px] px-1.5">LIVE</span>
              </div>
              <p className="text-text-secondary text-[12px] leading-relaxed">{aiSummary.status}</p>
              {aiSummary.summary && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {aiSummary.summary.map((line, i) => (
                    <span key={i} className="text-[10px] text-text-muted bg-surface/60 px-2 py-1 rounded-lg border border-border-subtle font-mono-custom">
                      {line}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <p className="text-text-muted text-[10px] shrink-0 hidden md:block font-mono-custom">{aiSummary.generated_at}</p>
          </div>
        </motion.div>
      )}

      {/* ── Stat Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-5">
        <StatCard label="Logs Today"    value={stats.total_logs_today}    color="blue"   icon={FileText}    sub="All ingested logs"                    delay={0}    />
        <StatCard label="Critical"      value={stats.critical_today}      color="red"    icon={AlertTriangle} sub="Needs immediate attention"           delay={0.04} />
        <StatCard label="Active Servers" value={stats.active_servers}    color="green"  icon={Server}      sub={`of ${stats.total_servers ?? 0} total`} delay={0.08} />
        <StatCard label="Unread Alerts" value={stats.unread_alerts}       color="yellow" icon={Bell}        sub="Pending review"                       delay={0.12} />
        <StatCard label="High Severity" value={stats.high_today}          color="purple" icon={ShieldAlert} sub="Today"                                delay={0.16} />
        <StatCard label="Failed Logins" value={stats.failed_logins_today} color="red"    icon={Lock}        sub="Today"                                delay={0.20} />
        <StatCard label="All Time Logs" value={stats.total_logs_all_time} color="cyan"   icon={Database}    sub="Total ingested"                       delay={0.24} />
        <StatCard label="Alerts Today"  value={stats.alerts_today}        color="yellow" icon={Megaphone}   sub="Notifications sent"                   delay={0.28} />
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Trend Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="lg:col-span-2 card-premium p-6 hover:bg-white/[0.05] transition-all"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/8 border border-accent/12 flex items-center justify-center">
                <Activity size={15} className="text-accent" />
              </div>
              <div>
                <p className="text-text-primary font-semibold text-[13px]">Log Volume Trends</p>
                <p className="text-text-muted text-[10px]">Real-time · Last 24 hours</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <span className="text-text-muted text-[10px]">Total</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-severity-critical" style={{ boxShadow: "0 0 4px #ff2244" }} />
                <span className="text-text-muted text-[10px]">Critical</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={trends} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="totalG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4da6ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4da6ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="critG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff2244" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ff2244" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="hour" tick={{ fill: "#3d5278", fontSize: 10, fontFamily: "JetBrains Mono" }} interval={3} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#3d5278", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="total"    stroke="#4da6ff" fill="url(#totalG)" strokeWidth={1.8} dot={false} />
              <Area type="monotone" dataKey="critical" stroke="#ff2244" fill="url(#critG)"  strokeWidth={1.8} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Severity Donut */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="card-premium p-6 hover:bg-white/[0.05] transition-all"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-severity-critical/8 border border-severity-critical/12 flex items-center justify-center">
              <ShieldAlert size={15} className="text-severity-critical" />
            </div>
            <div>
              <p className="text-text-primary font-semibold text-[13px]">Severity Split</p>
              <p className="text-text-muted text-[10px]">By classification</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={severity} dataKey="count" nameKey="severity"
                cx="50%" cy="50%" outerRadius={60} innerRadius={36}
                paddingAngle={4} strokeWidth={0}
              >
                {severity.map((_, i) => (
                  <Cell key={i} fill={["#ff2244", "#ff6b35", "#ffcc00", "#00ff88"][i] ?? "#4da6ff"} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {severity.map((s, i) => (
              <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-surface/50 border border-border-subtle">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ["#ff2244","#ff6b35","#ffcc00","#00ff88"][i], boxShadow: `0 0 5px ${["#ff2244","#ff6b35","#ffcc00","#00ff88"][i]}` }} />
                <span className="text-text-secondary text-[10px] truncate">{s.severity}</span>
                <span className="text-text-primary text-[11px] font-bold ml-auto font-display">{s.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Charts Row 2 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Weekly Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="card-premium p-6 hover:bg-white/[0.05] transition-all"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-accent/8 border border-accent/12 flex items-center justify-center">
              <TrendingUp size={15} className="text-accent" />
            </div>
            <div>
              <p className="text-text-primary font-semibold text-[13px]">Weekly Summary</p>
              <p className="text-text-muted text-[10px]">Log volume · Last 7 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={weekly} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" tick={{ fill: "#3d5278", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#3d5278", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="total"    fill="#4da6ff" radius={[5, 5, 0, 0]} opacity={0.85} />
              <Bar dataKey="critical" fill="#ff2244" radius={[5, 5, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Classifications */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="card-premium p-6 hover:bg-white/[0.05] transition-all"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-neon-purple/8 border border-neon-purple/12 flex items-center justify-center">
              <Zap size={15} className="text-neon-purple" />
            </div>
            <div>
              <p className="text-text-primary font-semibold text-[13px]">AI Classifications</p>
              <p className="text-text-muted text-[10px]">Smart log categorization</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-[44%] shrink-0">
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={classification} dataKey="count"
                    cx="50%" cy="50%" outerRadius={65} innerRadius={36}
                    paddingAngle={3} strokeWidth={0}
                  >
                    {classification.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2 pt-1">
              {classification.slice(0, 7).map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length], boxShadow: `0 0 4px ${PIE_COLORS[i % PIE_COLORS.length]}` }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-text-secondary text-[11px] truncate">{c.classification}</span>
                      <span className="text-text-primary text-[11px] font-bold shrink-0 font-display">{c.count}</span>
                    </div>
                    {/* Mini bar */}
                    <div className="h-0.5 rounded-full bg-surface/60">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, (c.count / (classification[0]?.count || 1)) * 100)}%`, backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Recent Critical Logs ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.36 }}
        className="card-premium overflow-hidden hover:bg-white/[0.05] transition-all"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-severity-critical/8 border border-severity-critical/12 flex items-center justify-center">
              <AlertTriangle size={15} className="text-severity-critical" />
            </div>
            <div>
              <p className="text-text-primary font-semibold text-[13px]">Recent Critical Events</p>
              <p className="text-text-muted text-[10px]">Last 10 high-priority incidents</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-severity-critical animate-ping opacity-40" />
              <span className="relative block w-2 h-2 rounded-full bg-severity-critical" style={{ boxShadow: "0 0 6px #ff2244" }} />
            </div>
            <span className="text-severity-critical text-[10px] font-bold">LIVE</span>
          </div>
        </div>

        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 px-5 py-2 bg-surface/30 border-b border-border-subtle">
          <span className="col-span-2 section-label">Severity</span>
          <span className="col-span-6 section-label">Message</span>
          <span className="col-span-2 section-label">Server</span>
          <span className="col-span-2 section-label text-right">Time</span>
        </div>

        <div className="divide-y divide-border-subtle/50">
          {recent.length === 0 ? (
            <div className="text-center py-12">
              <ShieldAlert size={36} className="text-text-muted mx-auto mb-3 opacity-20" />
              <p className="text-text-secondary text-[13px] font-medium">No critical events detected</p>
              <p className="text-text-muted text-[11px] mt-1 opacity-60">System operating normally</p>
            </div>
          ) : (
            recent.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.38 + i * 0.03 }}
                className="grid grid-cols-12 items-center px-5 py-3.5 row-hover"
              >
                <div className="col-span-12 md:col-span-2 mb-1 md:mb-0">
                  <SeverityBadge severity={log.severity} />
                </div>
                <div className="col-span-12 md:col-span-6 min-w-0">
                  <p className="text-text-primary text-[13px] truncate">{log.message}</p>
                  <p className="text-text-muted text-[10px] mt-0.5 font-mono-custom">{log.classification}</p>
                </div>
                <div className="col-span-6 md:col-span-2 min-w-0">
                  <span className="text-text-secondary text-[11px] truncate block">{typeof log.server === 'object' ? log.server?.name : log.server}</span>
                </div>
                <div className="col-span-6 md:col-span-2 text-right">
                  <span className="text-text-muted text-[10px] font-mono-custom">{log.time}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </Layout>
  );
}