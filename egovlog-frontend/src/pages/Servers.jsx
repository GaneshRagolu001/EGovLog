import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  Server as ServerIcon, Plus, X, Copy, Check, AlertTriangle,
  Wifi, Globe, Clock,
} from "lucide-react";

function HealthBadge({ health }) {
  const map = {
    healthy: "bg-severity-low/15 text-severity-low border-severity-low/20",
    warning: "bg-severity-medium/15 text-severity-medium border-severity-medium/20",
    critical: "bg-severity-critical/15 text-severity-critical border-severity-critical/20",
    inactive: "bg-surface text-text-muted border-border-subtle",
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold capitalize border ${map[health] ?? map.inactive}`}>{health}</span>;
}

export default function Servers() {
  const { hasPermission } = useAuth();
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", ip_address: "", location: "", environment: "production" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchServers = () => {
    api.get("/dashboard/servers")
      .then((res) => setServers(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { fetchServers(); }, []);

  const handleRegister = async (e) => {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      const res = await api.post("/servers", form);
      setNewKey(res.data.server.api_key);
      setForm({ name: "", ip_address: "", location: "", environment: "production" });
      fetchServers();
    } catch (err) { setError(err.response?.data?.message ?? "Failed to register server."); }
    finally { setSaving(false); }
  };

  const handleCopyKey = () => { navigator.clipboard.writeText(newKey); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <Layout title="Servers">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ServerIcon className="w-4 h-4 text-cyber-green" />
          <p className="text-text-secondary text-sm">{servers.length} registered servers</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setNewKey(""); setError(""); }} className={showForm ? "text-text-muted hover:text-text-primary text-[11px] font-medium px-3 py-1.5 rounded-lg border border-border-subtle hover:bg-white/[0.03] transition-all flex items-center gap-1.5" : "btn-primary text-[11px] py-1.5 px-3 flex items-center gap-1.5"}>
          {showForm ? <><X className="w-3 h-3" /> Cancel</> : <><Plus className="w-3 h-3" /> Register Server</>}
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border-subtle p-4 mb-4 bg-surface/20">
          <p className="text-text-primary font-semibold text-sm mb-4">Register New Server</p>
          {newKey && (
            <div className="mb-4 p-3 rounded-lg bg-severity-low/5 border border-severity-low/20">
              <p className="text-severity-low text-[12px] font-medium mb-1.5 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Server registered! Save this API key:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-void/50 text-cyber-green text-[11px] px-3 py-2 rounded-lg font-mono break-all border border-border-subtle">{newKey}</code>
                <button onClick={handleCopyKey} className="text-text-muted hover:text-text-primary text-[11px] font-medium px-2.5 py-2 rounded-lg border border-border-subtle hover:bg-white/[0.03] transition-all flex items-center gap-1 shrink-0">
                  {copied ? <Check className="w-3 h-3 text-severity-low" /> : <Copy className="w-3 h-3" />} {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          )}
          {error && (
            <div className="mb-3 p-3 rounded-lg bg-severity-critical/5 border border-severity-critical/20 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-severity-critical shrink-0" />
              <p className="text-severity-critical text-[12px]">{error}</p>
            </div>
          )}
          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Server Name *</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Payment Server 1" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">IP Address *</label><input required value={form.ip_address} onChange={(e) => setForm((f) => ({ ...f, ip_address: e.target.value }))} placeholder="192.168.1.10" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Location</label><input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Delhi Data Center" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Environment</label><select value={form.environment} onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value }))} className="input-premium w-full text-[12px] py-2"><option value="production">Production</option><option value="staging">Staging</option><option value="development">Development</option></select></div>
            <div className="md:col-span-2"><button type="submit" disabled={saving} className="btn-primary text-[12px] py-2 px-5">{saving ? "Registering..." : "Register Server"}</button></div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => <div key={i} className="rounded-xl border border-border-subtle p-4 bg-surface/20 h-44"><div className="skeleton h-3 w-24 mb-3 rounded" /><div className="skeleton h-5 w-16 mb-4 rounded" /><div className="grid grid-cols-3 gap-2 mb-3">{[...Array(3)].map((_, j) => <div key={j} className="skeleton h-10 rounded" />)}</div><div className="space-y-2">{[...Array(3)].map((_, j) => <div key={j} className="skeleton h-2.5 w-full rounded" />)}</div></div>)}
        </div>
      ) : servers.length === 0 ? (
        <div className="text-center py-14 rounded-xl border border-border-subtle bg-surface/20">
          <ServerIcon className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-30" />
          <p className="text-text-secondary text-sm">No servers registered yet</p>
          <p className="text-text-muted text-[10px] mt-0.5">Register a server to start monitoring</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {servers.map((server, i) => (
            <motion.div key={server.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl border border-border-subtle p-4 bg-surface/20 hover:border-border-default transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${server.status === "active" ? "bg-severity-low" : "bg-text-muted"}`} />
                  <p className="text-text-primary font-semibold text-[13px]">{server.name}</p>
                </div>
                <HealthBadge health={server.health} />
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="text-center p-2 rounded-lg bg-accent/5 border border-accent/8">
                  <p className="text-accent-bright font-bold text-base">{server.total_logs}</p>
                  <p className="text-text-muted text-[9px] uppercase tracking-wider">Total</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-severity-critical/5 border border-severity-critical/8">
                  <p className="text-severity-critical font-bold text-base">{server.critical_logs}</p>
                  <p className="text-text-muted text-[9px] uppercase tracking-wider">Critical</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-severity-medium/5 border border-severity-medium/8">
                  <p className="text-severity-medium font-bold text-base">{server.today_logs}</p>
                  <p className="text-text-muted text-[9px] uppercase tracking-wider">Today</p>
                </div>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between"><span className="text-text-muted flex items-center gap-1"><Wifi className="w-3 h-3" /> IP</span><span className="text-text-secondary font-mono">{server.ip_address}</span></div>
                <div className="flex items-center justify-between"><span className="text-text-muted flex items-center gap-1"><Globe className="w-3 h-3" /> Env</span><span className={`capitalize font-semibold ${server.environment === "production" ? "text-severity-critical" : server.environment === "staging" ? "text-severity-medium" : "text-severity-low"}`}>{server.environment}</span></div>
                <div className="flex items-center justify-between"><span className="text-text-muted flex items-center gap-1"><Clock className="w-3 h-3" /> Last</span><span className="text-text-secondary">{server.last_seen ?? "Never"}</span></div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </Layout>
  );
}
