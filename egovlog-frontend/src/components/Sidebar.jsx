import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, LayoutDashboard, FileText, Server, Bell,
  BarChart3, Users, ClipboardList, Shield, LogOut,
  ChevronLeft, ChevronRight, Activity, Cpu, Radio,
  Hexagon, Plus,
} from "lucide-react";

const navItems = [
  { label: "Home",         path: "/home",      icon: Home,            color: "blue"   },
  { label: "Dashboard",    path: "/dashboard", icon: LayoutDashboard, color: "blue"   },
  { label: "Log Explorer", path: "/logs",      icon: FileText,        color: "cyan"   },
  { label: "Servers",      path: "/servers",   icon: Server,          color: "green"  },
  { label: "Alerts",       path: "/notifications", icon: Bell,        color: "red"    },
  { label: "Reports",      path: "/reports",   icon: BarChart3,       color: "purple" },
  { label: "Submit Log",   path: "/logs/create", icon: Plus,            color: "cyan"   },
];

const adminItems = [
  { label: "Users",       path: "/users",      icon: Users,        color: "purple" },
  { label: "Audit Trail", path: "/audit-logs", icon: ClipboardList, color: "cyan"  },
];

const colorMap = {
  blue:   { active: "text-accent-bright",        dot: "bg-accent",           glow: "shadow-[0_0_8px_rgba(77,166,255,0.4)]" },
  cyan:   { active: "text-neon-cyan",            dot: "bg-neon-cyan",        glow: "shadow-[0_0_8px_rgba(0,245,255,0.4)]"  },
  green:  { active: "text-neon-green",           dot: "bg-neon-green",       glow: "shadow-[0_0_8px_rgba(0,255,136,0.4)]"  },
  red:    { active: "text-severity-critical",    dot: "bg-severity-critical",glow: "shadow-[0_0_8px_rgba(255,34,68,0.4)]"  },
  purple: { active: "text-neon-purple",          dot: "bg-neon-purple",      glow: "shadow-[0_0_8px_rgba(179,107,255,0.4)]"},
};

export default function Sidebar() {
  const { user, logout, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const roleName = user?.roles?.[0]?.name ?? "viewer";
  const roleLabel = roleName.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const roleStyles = {
    super_admin:      "text-neon-purple border-neon-purple/30 bg-neon-purple/8",
    security_analyst: "text-severity-medium border-severity-medium/30 bg-severity-medium/8",
    system_admin:     "text-accent border-accent/30 bg-accent/8",
    viewer:           "text-text-muted border-border-default bg-surface/50",
  };
  const roleStyle = roleStyles[roleName] ?? roleStyles.viewer;

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 228 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className="relative min-h-screen bg-[#0B1120] border-r border-white/5 flex flex-col shrink-0 z-20 overflow-hidden"
    >
      {/* Top shine */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />

      {/* Logo */}
      <div className="px-3 py-4 border-b border-border-subtle flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0">
          <Shield className="w-4.5 h-4.5 text-white" size={18} />
          <div className="absolute inset-0 rounded-xl bg-white/5" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="min-w-0"
            >
              <p className="text-text-primary font-bold text-[14px] leading-none font-display tracking-tight">EGovLog</p>
              <p className="text-text-muted text-[9px] mt-1 font-semibold tracking-[0.18em] uppercase">Cyber Monitor</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-[52px] w-7 h-7 rounded-full bg-elevated border border-border-default flex items-center justify-center text-text-muted hover:text-accent hover:border-accent/30 transition-all z-30 shadow-xl shadow-black/40"
      >
        <motion.div animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.25 }}>
          <ChevronRight className="w-3 h-3" />
        </motion.div>
      </button>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden scroll-container">
        {/* Section label */}
        <AnimatePresence>
          {!collapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="section-label px-3 pb-2"
            >
              Monitoring
            </motion.p>
          )}
        </AnimatePresence>

        {navItems.map((item) => {
          const c = colorMap[item.color] ?? colorMap.blue;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-180 relative ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-white border border-indigo-500/20"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-indicator"
                      className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full ${c.dot} ${c.glow}`}
                      transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    />
                  )}
                  <item.icon
                    className={`shrink-0 transition-colors ${
                      isActive ? c.active : "text-text-muted group-hover:text-text-secondary"
                    }`}
                    size={16}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="truncate"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </>
              )}
            </NavLink>
          );
        })}

        {/* Admin */}
        {isSuperAdmin() && (
          <>
            <div className="my-2 px-2">
              <div className="divider" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="section-label px-3 pb-2 pt-1"
                >
                  Administration
                </motion.p>
              )}
            </AnimatePresence>

            {adminItems.map((item) => {
              const c = colorMap[item.color] ?? colorMap.blue;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-180 relative ${
                      isActive
                        ? "bg-gradient-to-r from-indigo-500/20 to-violet-500/10 text-white border border-indigo-500/20"
                        : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-admin-indicator"
                          className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full ${c.dot} ${c.glow}`}
                          transition={{ type: "spring", stiffness: 400, damping: 28 }}
                        />
                      )}
                      <item.icon
                        className={`shrink-0 transition-colors ${
                          isActive ? c.active : "text-text-muted group-hover:text-text-secondary"
                        }`}
                        size={16}
                      />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      {/* System Status */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 pb-2"
          >
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-neon-green/[0.04] border border-neon-green/[0.1]">
              <div className="relative w-2 h-2 shrink-0">
                <span className="absolute inset-0 rounded-full bg-neon-green animate-ping opacity-40" />
                <span className="relative block w-2 h-2 rounded-full bg-neon-green" style={{ boxShadow: "0 0 6px #00ff88" }} />
              </div>
              <span className="text-[11px] text-neon-green font-semibold">All Systems Operational</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Profile */}
      <div className="p-2 border-t border-border-subtle shrink-0">
        <div className={`flex items-center gap-2.5 px-2 py-2.5 rounded-xl hover:bg-white/[0.02] transition-all group ${collapsed ? "justify-center" : ""}`}>
          {/* Avatar */}
          <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-neon-purple flex items-center justify-center text-white text-[12px] font-bold shrink-0 shadow-md shadow-accent/20">
            {user?.name?.[0]?.toUpperCase() ?? "U"}
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-neon-green border-2 border-abyss" style={{ boxShadow: "0 0 5px #00ff88" }} />
          </div>

          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="flex-1 min-w-0"
              >
                <p className="text-text-primary text-[12px] font-semibold truncate">{user?.name}</p>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold border ${roleStyle}`}>
                  {roleLabel}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {!collapsed && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleLogout}
                title="Logout"
                type="button"
                className="text-text-faint hover:text-severity-critical transition-colors shrink-0 p-1.5 rounded-lg hover:bg-severity-critical/8 cursor-pointer relative z-50"
              >
                <LogOut size={14} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom shine */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/10 to-transparent pointer-events-none" />
    </motion.aside>
  );
}