import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Users as UsersIcon, Plus, X, Check, AlertTriangle, UserPlus, ToggleLeft, ToggleRight } from "lucide-react";

const ROLE_COLORS = {
  super_admin: "bg-cyber-purple/12 text-cyber-purple border-cyber-purple/20",
  security_analyst: "bg-severity-medium/12 text-severity-medium border-severity-medium/20",
  system_admin: "bg-accent/12 text-accent border-accent/20",
  viewer: "bg-surface text-text-muted border-border-subtle",
};

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "viewer" });

  const fetchAll = () => {
    setLoading(true);
    Promise.all([api.get("/users"), api.get("/roles")])
      .then(([u, r]) => { setUsers(u.data.data ?? []); setRoles(r.data ?? []); })
      .catch(console.error).finally(() => setLoading(false));
  };
  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError(""); setSuccess(""); setSaving(true);
    try { await api.post("/users", form); setSuccess("User created."); setForm({ name: "", email: "", password: "", role: "viewer" }); setShowForm(false); fetchAll(); setTimeout(() => setSuccess(""), 3000); }
    catch (err) { setError(err.response?.data?.message ?? "Failed."); } finally { setSaving(false); }
  };
  const handleRoleChange = async (id, role) => { try { await api.patch(`/users/${id}/role`, { role }); setSuccess("Role updated."); fetchAll(); setTimeout(() => setSuccess(""), 3000); } catch (err) { setError(err.response?.data?.message ?? "Failed."); } };
  const handleToggle = async (id, active) => { try { await api.patch(`/users/${id}/toggle`); setSuccess(active ? "Deactivated." : "Activated."); fetchAll(); setTimeout(() => setSuccess(""), 3000); } catch (err) { setError(err.response?.data?.message ?? "Failed."); } };

  return (
    <Layout title="User Management">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2"><UsersIcon className="w-4 h-4 text-cyber-purple" /><p className="text-text-secondary text-sm">{users.length} users total</p></div>
        <button onClick={() => { setShowForm(!showForm); setError(""); setSuccess(""); }} className={showForm ? "text-text-muted hover:text-text-primary text-[11px] font-medium px-3 py-1.5 rounded-lg border border-border-subtle hover:bg-white/[0.03] transition-all flex items-center gap-1.5" : "btn-primary text-[11px] py-1.5 px-3 flex items-center gap-1.5"}>
          {showForm ? <><X className="w-3 h-3" /> Cancel</> : <><UserPlus className="w-3 h-3" /> Create User</>}
        </button>
      </div>

      {success && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mb-3 p-3 rounded-lg bg-severity-low/5 border border-severity-low/20 flex items-center gap-2"><Check className="w-3.5 h-3.5 text-severity-low shrink-0" /><p className="text-severity-low text-[12px]">{success}</p></motion.div>}
      {error && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mb-3 p-3 rounded-lg bg-severity-critical/5 border border-severity-critical/20 flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 text-severity-critical shrink-0" /><p className="text-severity-critical text-[12px]">{error}</p></motion.div>}

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-border-subtle p-4 mb-4 bg-surface/20">
          <p className="text-text-primary font-semibold text-sm mb-4">Create New User</p>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Full Name *</label><input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Security Analyst" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Email *</label><input required type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="analyst@egovlog.in" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Password *</label><input required type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Min 8 characters" className="input-premium w-full text-[12px] py-2" /></div>
            <div><label className="block text-text-secondary text-[11px] font-medium mb-1.5">Role *</label><select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className="input-premium w-full text-[12px] py-2">{roles.map((r) => <option key={r.id} value={r.name}>{r.name.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}</select></div>
            <div className="md:col-span-2"><button type="submit" disabled={saving} className="btn-primary text-[12px] py-2 px-5">{saving ? "Creating..." : "Create User"}</button></div>
          </form>
        </motion.div>
      )}

      <div className="rounded-xl border border-border-subtle overflow-hidden bg-surface/20">
        {loading ? (
          <div className="p-4 space-y-2.5">{[...Array(6)].map((_, i) => <div key={i} className="flex items-center gap-3"><div className="skeleton w-7 h-7 rounded-full" /><div className="skeleton h-3.5 w-28 rounded" /><div className="skeleton h-5 w-16 rounded" /><div className="skeleton h-5 w-14 rounded" /><div className="skeleton h-3.5 w-24 rounded" /><div className="skeleton h-6 w-20 rounded" /><div className="skeleton h-6 w-18 rounded" /></div>)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr>{["User", "Role", "Status", "Last Login", "Change Role", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {users.map((user) => {
                  const roleName = user.roles?.[0]?.name ?? "viewer";
                  const roleLabel = roleName.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
                  const isMe = user.id === me?.id;
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-cyber-purple flex items-center justify-center text-white text-[10px] font-bold shrink-0">{user.name?.[0]?.toUpperCase()}</div>
                          <div>
                            <p className="text-text-primary font-medium text-[12px]">{user.name}{isMe && <span className="ml-1 text-[9px] text-accent font-bold">(you)</span>}</p>
                            <p className="text-text-muted text-[10px]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${ROLE_COLORS[roleName] ?? ROLE_COLORS.viewer}`}>{roleLabel}</span></td>
                      <td><span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${user.is_active ? "bg-severity-low/12 text-severity-low border-severity-low/20" : "bg-surface text-text-muted border-border-subtle"}`}>{user.is_active ? "Active" : "Inactive"}</span></td>
                      <td className="text-text-muted text-[11px]">{user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "Never"}</td>
                      <td>{!isMe ? <select defaultValue={roleName} onChange={(e) => handleRoleChange(user.id, e.target.value)} className="input-premium text-[11px] py-1 px-2">{roles.map((r) => <option key={r.id} value={r.name}>{r.name.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}</select> : <span className="text-text-muted text-[11px]">—</span>}</td>
                      <td>{!isMe ? <button onClick={() => handleToggle(user.id, user.is_active)} className={`text-[10px] px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1 border ${user.is_active ? "bg-severity-critical/8 text-severity-critical border-severity-critical/15 hover:bg-severity-critical/15" : "bg-severity-low/8 text-severity-low border-severity-low/15 hover:bg-severity-low/15"}`}>{user.is_active ? <><ToggleRight className="w-3 h-3" /> Deactivate</> : <><ToggleLeft className="w-3 h-3" /> Activate</>}</button> : <span className="text-text-muted text-[11px]">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
