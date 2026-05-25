import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import {
  Shield, LayoutDashboard, FileText, Server, Bell,
  BarChart3, Users, ClipboardList, ArrowRight, Zap,
  Brain, Lock, Activity, LogOut, Sparkles, Radio,
  Globe, AlertTriangle, Eye, ChevronRight,
} from "lucide-react";

/* ── Feature Card ── */
function FeatureCard({ icon: Icon, title, description, color, path, delay, badge }) {
  const navigate = useNavigate();
  const c = {
    blue:   { border: "hover:border-accent/25",          icon: "text-accent",          bg: "bg-accent/8",          iconBorder: "border-accent/15"          },
    red:    { border: "hover:border-severity-critical/25",icon: "text-severity-critical",bg:"bg-severity-critical/8",iconBorder: "border-severity-critical/15"},
    green:  { border: "hover:border-neon-green/25",       icon: "text-neon-green",      bg: "bg-neon-green/6",      iconBorder: "border-neon-green/15"       },
    yellow: { border: "hover:border-severity-medium/25",  icon: "text-severity-medium", bg: "bg-severity-medium/8", iconBorder: "border-severity-medium/15"  },
    purple: { border: "hover:border-neon-purple/25",      icon: "text-neon-purple",     bg: "bg-neon-purple/8",     iconBorder: "border-neon-purple/15"      },
    cyan:   { border: "hover:border-neon-cyan/25",        icon: "text-neon-cyan",       bg: "bg-neon-cyan/6",       iconBorder: "border-neon-cyan/15"        },
  }[color] ?? {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => navigate(path)}
      className="p-5 cursor-pointer group rounded-3xl border border-white/8 bg-white/[0.03] hover:bg-white/[0.05] transition-all hover:-translate-y-1"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.iconBorder} flex items-center justify-center group-hover:scale-110 transition-transform`}>
          <Icon className={c.icon} size={18} />
        </div>
        <div className="flex items-center gap-2">
          {badge && <span className="badge badge-critical text-[8px] px-1.5">{badge}</span>}
          <ArrowRight size={14} className="text-text-muted group-hover:text-text-primary group-hover:translate-x-0.5 transition-all opacity-0 group-hover:opacity-100" />
        </div>
      </div>
      <h3 className="text-text-primary font-semibold text-[14px] mb-1.5">{title}</h3>
      <p className="text-text-muted text-[12px] leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const roleName     = user?.roles?.[0]?.name ?? "viewer";
  const roleLabel    = roleName.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const isSuperAdmin = user?.roles?.some((r) => r.name === "super_admin");

  const roleStyle = {
    super_admin:      "text-neon-purple border-neon-purple/30 bg-neon-purple/8",
    security_analyst: "text-severity-medium border-severity-medium/30 bg-severity-medium/8",
    system_admin:     "text-accent border-accent/30 bg-accent/8",
    viewer:           "text-text-muted border-border-default bg-surface/50",
  }[roleName] ?? "text-text-muted border-border-default bg-surface/50";

  return (
    <div className="min-h-screen bg-void relative overflow-x-hidden">

      {/* ── Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
      </div>

      {/* ── Announcement Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 py-2 text-center overflow-hidden"
        style={{ background: "linear-gradient(90deg, #0d1a3a 0%, #1a2f66 50%, #0d1a3a 100%)" }}
      >
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(90deg, transparent 0%, rgba(77,166,255,0.3) 50%, transparent 100%)" }} />
        <p className="relative text-accent-bright/90 text-[11px] font-medium tracking-wide flex items-center justify-center gap-2 px-4">
          <Sparkles size={11} className="shrink-0" />
          <span>AI-Powered E-Governance Infrastructure Protection — Real-time monitoring across all government servers</span>
          <Sparkles size={11} className="shrink-0" />
        </p>
      </motion.div>

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative z-10 flex items-center justify-between px-8 py-4 max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-neon-purple flex items-center justify-center shadow-lg shadow-accent/20">
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <span className="text-text-primary font-bold text-[15px] font-display">EGovLog</span>
            <span className="ml-2 text-accent text-[9px] font-bold uppercase tracking-[0.2em]">Shield</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-subtle bg-surface/30">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-accent to-neon-purple flex items-center justify-center text-white text-[10px] font-bold">
              {user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <span className="text-text-secondary text-[12px] font-medium">{user?.name}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold border ${roleStyle}`}>{roleLabel}</span>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="btn-primary flex items-center gap-2 text-[12px] py-2 px-4"
          >
            <LayoutDashboard size={13} />
            Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="btn-ghost flex items-center gap-1.5 text-[12px] py-2 px-3"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </motion.nav>

      {/* ── Hero ── */}
      <section className="relative z-10 text-center pt-24 pb-24 px-8 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6">
            <Radio size={11} className="text-accent animate-pulse" />
            <span className="text-accent text-[11px] font-semibold tracking-wider">LIVE MONITORING ACTIVE</span>
          </div>

          <h1 className="text-7xl font-bold leading-[0.95] tracking-tight mb-6">
            AI-Powered
            <br />
            Governance Intelligence
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            AI-driven e-governance server log monitoring and threat detection platform.
            Real-time intelligence, predictive analytics, and automated incident response.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button onClick={() => navigate("/dashboard")} className="btn-primary flex items-center gap-2.5 py-3.5 px-8 text-[14px]">
              <LayoutDashboard size={16} />
              Open Dashboard
              <ChevronRight size={14} />
            </button>
            <button onClick={() => navigate("/logs")} className="btn-ghost flex items-center gap-2.5 py-3.5 px-8 text-[14px]">
              <FileText size={16} />
              Explore Logs
            </button>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="inline-flex items-center gap-10 mt-14 px-8 py-4 rounded-2xl bg-surface/30 border border-border-subtle backdrop-blur-sm"
        >
          {[
            { label: "Real-time Logs", value: "98K+",  color: "text-accent-bright" },
            { label: "Threats Blocked", value: "1.2K+", color: "text-severity-critical" },
            { label: "Servers Monitored", value: "38",  color: "text-neon-green" },
            { label: "Uptime SLA",       value: "99.9%",color: "text-neon-cyan" },
          ].map((s, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className={`text-xl font-bold font-display ${s.color}`}>{s.value}</span>
              <span className="text-[9px] text-text-muted uppercase tracking-wider mt-1">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── Feature Grid ── */}
      <section className="relative z-10 px-8 pb-16 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <p className="section-label mb-3">Platform Modules</p>
          <h2 className="text-2xl font-bold font-display text-text-primary">Everything You Need</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <FeatureCard icon={LayoutDashboard} title="Overview Dashboard"  description="Real-time metrics, live log trends, severity breakdowns, and AI analysis summaries." color="blue"   path="/dashboard"     delay={0.06} />
          <FeatureCard icon={FileText}        title="Log Explorer"        description="Advanced search and filtering through ingested server logs with classification data." color="cyan"   path="/logs"          delay={0.10} />
          <FeatureCard icon={AlertTriangle}   title="Threat Detection"    description="Automated threat detection with severity scoring and incident classification."        color="red"    path="/dashboard"     delay={0.14} badge="HOT" />
          <FeatureCard icon={Server}          title="Server Monitoring"   description="Track all registered infrastructure nodes, health status, and activity metrics."     color="green"  path="/servers"       delay={0.18} />
          <FeatureCard icon={Bell}            title="Alert Center"        description="Intelligent notification management with priority-based filtering and bulk actions."  color="yellow" path="/notifications"  delay={0.22} />
          <FeatureCard icon={BarChart3}       title="Analytics & Reports" description="Generate comprehensive PDF/CSV reports with custom date ranges and severity filters." color="purple" path="/reports"        delay={0.26} />
          <FeatureCard icon={Brain}           title="AI Intelligence"     description="Machine learning-powered log classification with natural language threat summaries."   color="cyan"   path="/dashboard"     delay={0.30} />
          {isSuperAdmin && (
            <>
              <FeatureCard icon={Users}        title="User Management"    description="Create, manage, and control role-based access for all platform users."              color="purple" path="/users"          delay={0.34} />
              <FeatureCard icon={ClipboardList} title="Audit Trail"       description="Complete immutable audit log of all administrative actions and system changes."       color="cyan"   path="/audit-logs"    delay={0.38} />
            </>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <div className="relative z-10 border-t border-border-subtle py-6 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield size={14} className="text-text-muted" />
            <span className="text-text-muted text-[11px]">EGovLog — AICTE E-Governance Initiative · v3.0</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-neon-green" style={{ boxShadow: "0 0 5px #00ff88" }} />
            <span className="text-neon-green text-[11px] font-medium">All systems operational</span>
          </div>
        </div>
      </div>
    </div>
  );
}