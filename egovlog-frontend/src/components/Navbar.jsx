import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Search, X, ArrowRight, Clock, Shield, FileText, Server, Users } from "lucide-react";
import api from "../api/axios";

const quickLinks = [
  { label: "Dashboard", path: "/dashboard", icon: Shield },
  { label: "Log Explorer", path: "/logs", icon: FileText },
  { label: "Servers", path: "/servers", icon: Server },
  { label: "Users", path: "/users", icon: Users },
];

export default function Navbar({ title }) {
  const [unread, setUnread] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    api.get("/notifications/unread")
      .then((res) => setUnread(res.data.count ?? 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setShowSearch((s) => !s);
      }
      if (e.key === "Escape") setShowSearch(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (showSearch) searchRef.current?.focus();
  }, [showSearch]);

  const timeStr = currentTime.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = currentTime.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <>
      <header className="h-[72px] border-b border-white/5 bg-[#0B1120]/80 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-20">
        {/* Subtle top gradient */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/15 to-transparent" />

        {/* Left: Title */}
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-text-primary font-semibold text-[15px] tracking-tight font-display truncate">{title}</h1>
          <div className="hidden sm:block w-px h-4 bg-border-subtle" />
          <span className="hidden sm:block text-text-muted text-[11px] font-mono-custom">{dateStr}</span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Live Clock */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface/40 border border-border-subtle">
            <div className="flex items-center gap-1.5">
              <div className="relative w-1.5 h-1.5">
                <span className="absolute inset-0 rounded-full bg-neon-green animate-ping opacity-40" />
                <span className="relative block w-1.5 h-1.5 rounded-full bg-neon-green" />
              </div>
              <span className="text-neon-green text-[10px] font-bold tracking-wider">LIVE</span>
            </div>
            <span className="text-text-muted text-[11px] font-mono-custom">{timeStr}</span>
          </div>

          {/* Search Trigger */}
          <button
            onClick={() => setShowSearch(true)}
            className="hidden md:flex items-center gap-3 px-4 h-11 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.05] transition-all"
          >
            <Search size={13} />
            <span>Search...</span>
            <kbd className="ml-1 px-1.5 py-0.5 rounded bg-void/60 border border-border-subtle text-[10px] font-mono text-text-faint">⌘K</kbd>
          </button>

          {/* Notifications */}
          <button
            onClick={() => navigate("/notifications")}
            className="relative w-11 h-11 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center hover:bg-white/[0.05]"
          >
            <Bell size={16} />
            <AnimatePresence>
              {unread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] bg-severity-critical text-white text-[8px] rounded-full flex items-center justify-center font-bold px-0.5 border border-abyss"
                  style={{ boxShadow: "0 0 6px rgba(255,34,68,0.5)" }}
                >
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* Command Palette */}
      <AnimatePresence>
        {showSearch && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="modal-backdrop"
              onClick={() => setShowSearch(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-[560px] z-[60] mx-4"
            >
              <div className="glass-card shadow-2xl shadow-black/60">
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-border-subtle">
                  <Search size={16} className="text-text-muted shrink-0" />
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search logs, servers, alerts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery.trim()) {
                        navigate(`/logs?search=${encodeURIComponent(searchQuery)}`);
                        setShowSearch(false);
                      }
                    }}
                    className="flex-1 bg-transparent text-text-primary text-[14px] placeholder-text-muted outline-none"
                  />
                  <button onClick={() => setShowSearch(false)} className="text-text-muted hover:text-text-secondary transition-colors">
                    <X size={15} />
                  </button>
                </div>

                {/* Quick Links */}
                <div className="p-3">
                  <p className="section-label px-2 mb-2">Quick Navigation</p>
                  <div className="space-y-0.5">
                    {quickLinks.map((link) => (
                      <button
                        key={link.path}
                        onClick={() => { navigate(link.path); setShowSearch(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent/6 text-text-secondary hover:text-text-primary transition-all group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-surface/80 border border-border-subtle flex items-center justify-center group-hover:border-accent/20 transition-colors">
                          <link.icon size={13} className="text-text-muted group-hover:text-accent transition-colors" />
                        </div>
                        <span className="text-[13px] font-medium">{link.label}</span>
                        <ArrowRight size={12} className="ml-auto opacity-0 group-hover:opacity-100 text-text-muted transition-all -translate-x-1 group-hover:translate-x-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-border-subtle flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[10px] text-text-muted">
                    <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-surface rounded border border-border-default font-mono text-[9px]">↵</kbd> to search</span>
                    <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-surface rounded border border-border-default font-mono text-[9px]">esc</kbd> to close</span>
                  </div>
                  <span className="text-text-faint text-[10px]">EGovLog Search</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}