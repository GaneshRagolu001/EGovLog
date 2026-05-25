import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "../components/Layout";
import api from "../api/axios";
import {
  Search, Filter, RotateCcw, ChevronLeft, ChevronRight,
  FileText, Inbox, SlidersHorizontal, Calendar, ExternalLink,
  ChevronDown, Plus,
} from "lucide-react";

const LEVELS          = ["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"];
const CLASSIFICATIONS = ["Security", "Authentication", "Database", "Network", "Performance", "Infrastructure", "API", "Informational"];
const SEVERITIES      = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

/* ── Badges ── */
function SeverityBadge({ severity }) {
  const cls = { CRITICAL:"badge-critical", HIGH:"badge-high", MEDIUM:"badge-medium", LOW:"badge-low" }[severity] ?? "badge-info";
  return <span className={`badge ${cls}`}>{severity}</span>;
}
function LevelBadge({ level }) {
  const styles = {
    CRITICAL: "bg-severity-critical/10 text-severity-critical border-severity-critical/20",
    ERROR:    "bg-severity-high/10 text-severity-high border-severity-high/20",
    WARNING:  "bg-severity-medium/10 text-severity-medium border-severity-medium/20",
    INFO:     "bg-accent/10 text-accent border-accent/20",
    DEBUG:    "bg-surface text-text-muted border-border-subtle",
  }[level] ?? "bg-surface text-text-muted border-border-subtle";
  return <span className={`badge ${styles} font-mono-custom`}>{level}</span>;
}
function ClassBadge({ label }) {
  const styles = {
    Security:       "bg-severity-critical/8 text-severity-critical border-severity-critical/15",
    Authentication: "bg-neon-purple/8 text-neon-purple border-neon-purple/15",
    Database:       "bg-accent/8 text-accent border-accent/15",
    Network:        "bg-neon-cyan/8 text-neon-cyan border-neon-cyan/15",
    Performance:    "bg-severity-medium/8 text-severity-medium border-severity-medium/15",
    Infrastructure: "bg-severity-high/8 text-severity-high border-severity-high/15",
    API:            "bg-neon-green/6 text-neon-green border-neon-green/12",
    Informational:  "bg-surface text-text-muted border-border-subtle",
  }[label] ?? "bg-surface text-text-muted border-border-subtle";
  return <span className={`badge ${styles}`}>{label}</span>;
}

/* ── Skeleton Row ── */
function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-5 py-4 border-b border-border-subtle/50">
      <div className="skeleton h-5 w-16 rounded" />
      <div className="skeleton h-5 w-14 rounded" />
      <div className="flex-1 skeleton h-4 rounded" />
      <div className="skeleton h-5 w-20 rounded" />
      <div className="skeleton h-4 w-24 rounded" />
    </div>
  );
}

export default function Logs() {
  const navigate = useNavigate();
  const [filters, setFilters]       = useState({ search: "", level: "", classification: "", severity: "", from: "", to: "" });
  const [applied, setApplied]       = useState({});
  const [logs, setLogs]             = useState([]);
  const [meta, setMeta]             = useState(null);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const fetchLogs = useCallback((params = {}, pg = 1) => {
    setLoading(true);
    const query = { ...params, page: pg };
    Object.keys(query).forEach((k) => !query[k] && delete query[k]);
    api.get("/logs", { params: query })
      .then((res) => { setLogs(res.data.data ?? []); setMeta(res.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchLogs(applied, page); }, [page, applied]);

  const handleApply = () => { setPage(1); setApplied({ ...filters }); };
  const handleReset = () => {
    const empty = { search: "", level: "", classification: "", severity: "", from: "", to: "" };
    setFilters(empty); setApplied({}); setPage(1);
  };

  const activeCount = Object.values(applied).filter(Boolean).length;

  return (
    <Layout title="Log Explorer">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        {/* Left: count + active filters */}
        <div className="flex items-center gap-3">
          <FileText size={16} className="text-accent" />
          <p className="text-text-secondary text-[13px]">
            {meta ? (
              <><span className="text-text-primary font-semibold">{meta.total?.toLocaleString()}</span> total logs</>
            ) : "Loading..."}
          </p>
          {activeCount > 0 && (
            <span className="badge badge-info">{activeCount} filter{activeCount > 1 ? "s" : ""} active</span>
          )}
        </div>

        {/* Right: Submit Log + Filters toggle */}
        <div className="flex items-center gap-2">
          {/* ── Submit Log Button ── */}
          <button
            onClick={() => navigate("/logs/create")}
            className="btn-primary flex items-center gap-1.5 text-[12px] py-2 px-4"
          >
            <Plus size={13} />
            Submit Log
          </button>

          {/* Filters toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-ghost flex items-center gap-2 text-[12px] py-2 ${showFilters ? "text-accent border-accent/20" : ""}`}
          >
            <SlidersHorizontal size={13} />
            Filters
            <ChevronDown size={12} className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── Filter Panel ── */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden mb-4"
          >
            <div className="filters-panel">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-3">
                {/* Search */}
                <div className="md:col-span-2 relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="text" placeholder="Search messages..."
                    value={filters.search}
                    onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && handleApply()}
                    className="input-premium pl-9 text-[12px]"
                  />
                </div>

                {/* Level */}
                <div className="relative">
                  <select value={filters.level} onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))} className="select-premium w-full text-[12px]">
                    <option value="">All Levels</option>
                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>

                {/* Classification */}
                <div className="relative">
                  <select value={filters.classification} onChange={(e) => setFilters((f) => ({ ...f, classification: e.target.value }))} className="select-premium w-full text-[12px]">
                    <option value="">All Types</option>
                    {CLASSIFICATIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Severity */}
                <div className="relative">
                  <select value={filters.severity} onChange={(e) => setFilters((f) => ({ ...f, severity: e.target.value }))} className="select-premium w-full text-[12px]">
                    <option value="">All Severities</option>
                    {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Placeholder */}
                <div />
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="relative">
                  <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input type="date" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} className="input-premium pl-9 text-[12px]" />
                </div>
                <div className="relative">
                  <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input type="date" value={filters.to}   onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}   className="input-premium pl-9 text-[12px]" />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleApply} className="btn-primary flex-1 flex items-center justify-center gap-2 text-[12px] py-2">
                    <Filter size={13} /> Apply
                  </button>
                  <button onClick={handleReset} className="btn-ghost flex items-center gap-1.5 text-[12px] py-2 px-3">
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Log Table ── */}
      <div className="card-premium overflow-hidden">
        {/* Table Header */}
        <div className="hidden md:grid grid-cols-12 px-5 py-3 border-b border-border-subtle bg-surface/40">
          {["Severity", "Level", "Message", "Classification", "Server", "Time"].map((h, i) => (
            <span key={i} className={`section-label ${i === 2 ? "col-span-4" : i === 0 || i === 1 ? "col-span-1" : "col-span-2"}`}>{h}</span>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-border-subtle/40">
          {loading ? (
            [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
          ) : logs.length === 0 ? (
            <div className="py-20 text-center">
              <Inbox size={40} className="text-text-muted mx-auto mb-4 opacity-20" />
              <p className="text-text-secondary text-[14px] font-medium">No logs found</p>
              <p className="text-text-muted text-[12px] mt-1">Try adjusting your filters</p>
              <button
                onClick={() => navigate("/logs/create")}
                className="btn-primary inline-flex items-center gap-2 text-[12px] py-2 px-4 mt-4"
              >
                <Plus size={13} />
                Submit your first log
              </button>
            </div>
          ) : (
            logs.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.015 }}
                onClick={() => navigate(`/logs/${log.id}`)}
                className="grid grid-cols-12 items-center px-5 py-3.5 row-hover gap-2"
              >
                <div className="col-span-6 md:col-span-1">
                  <SeverityBadge severity={log.severity} />
                </div>
                <div className="col-span-6 md:col-span-1">
                  <LevelBadge level={log.level} />
                </div>
                <div className="col-span-12 md:col-span-4 min-w-0">
                  <p className="text-text-primary text-[13px] truncate">{log.message}</p>
                  <p className="text-text-muted text-[10px] mt-0.5 font-mono-custom md:hidden">
                    {typeof log.server === "object" ? log.server?.name : log.server} · {log.created_at}
                  </p>
                </div>
                <div className="hidden md:block col-span-2">
                  <ClassBadge label={log.classification} />
                </div>
                <div className="hidden md:block col-span-2">
                  <span className="text-text-secondary text-[12px]">
                    {typeof log.server === "object" ? log.server?.name : log.server}
                  </span>
                </div>
                <div className="hidden md:flex col-span-2 items-center justify-between">
                  <span className="text-text-muted text-[11px] font-mono-custom truncate">{log.created_at}</span>
                  <ExternalLink size={12} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-border-subtle bg-surface/20">
            <p className="text-text-muted text-[12px]">
              Page <span className="text-text-primary font-semibold">{page}</span> of{" "}
              <span className="text-text-primary font-semibold">{meta.last_page}</span>
              <span className="ml-2 text-text-muted">· {meta.total?.toLocaleString()} total</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost p-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="flex items-center gap-1">
                {[...Array(Math.min(5, meta.last_page))].map((_, i) => {
                  const pg = Math.max(1, page - 2) + i;
                  if (pg > meta.last_page) return null;
                  return (
                    <button
                      key={pg}
                      onClick={() => setPage(pg)}
                      className={`w-8 h-8 rounded-lg text-[12px] font-medium transition-all ${
                        pg === page
                          ? "bg-accent/15 text-accent-bright border border-accent/20"
                          : "text-text-muted hover:text-text-primary hover:bg-white/[0.025]"
                      }`}
                    >
                      {pg}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                disabled={page === meta.last_page}
                className="btn-ghost p-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}