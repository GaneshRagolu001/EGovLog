import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import api from "../api/axios";
import { Bell, Check, CheckCheck, AlertTriangle, Server, Clock, Inbox } from "lucide-react";

function SeverityBadge({ severity }) {
  const map = {
    CRITICAL: "bg-severity-critical/15 text-severity-critical border-severity-critical/20",
    HIGH: "bg-severity-high/15 text-severity-high border-severity-high/20",
    MEDIUM: "bg-severity-medium/15 text-severity-medium border-severity-medium/20",
    LOW: "bg-severity-low/15 text-severity-low border-severity-low/20",
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border whitespace-nowrap ${map[severity] ?? map.LOW}`}>{severity}</span>;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [filter, setFilter] = useState("all");

  const fetchNotifications = () => {
    setLoading(true);
    Promise.all([api.get("/notifications"), api.get("/notifications/unread")])
      .then(([all, unread]) => { setNotifications(all.data.data ?? []); setUnreadCount(unread.data.count ?? 0); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { fetchNotifications(); }, []);

  const markAllRead = async () => { setMarking(true); try { await api.patch("/notifications/read-all"); fetchNotifications(); } catch (e) {} finally { setMarking(false); } };
  const markOne = async (id) => { try { await api.patch(`/notifications/${id}/read`); fetchNotifications(); } catch (e) {} };

  const displayed = filter === "unread" ? notifications.filter((n) => !n.read_at) : notifications;

  return (
    <Layout title="Alerts & Notifications">
      <div className="flex items-center justify-between mb-4">
        <div className="flex bg-surface/60 border border-border-subtle rounded-lg p-0.5">
          {["all", "unread"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-[11px] font-semibold capitalize transition-all ${filter === f ? "bg-accent/12 text-accent" : "text-text-muted hover:text-text-primary"}`}>
              {f}{f === "unread" && unreadCount > 0 && <span className="ml-1 bg-severity-critical text-white text-[9px] px-1 py-0.5 rounded-full font-bold">{unreadCount}</span>}
            </button>
          ))}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} disabled={marking} className="text-text-muted hover:text-text-primary text-[11px] font-medium px-3 py-1.5 rounded-lg border border-border-subtle hover:bg-white/[0.03] transition-all disabled:opacity-50 flex items-center gap-1.5">
            <CheckCheck className="w-3 h-3" /> {marking ? "Marking..." : "Mark all read"}
          </button>
        )}
      </div>

      <div className="rounded-xl border border-border-subtle overflow-hidden bg-surface/20">
        {loading ? (
          <div className="p-4 space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="flex items-start gap-3"><div className="skeleton w-2 h-2 rounded-full mt-2 shrink-0" /><div className="skeleton w-8 h-8 rounded-lg shrink-0" /><div className="flex-1 space-y-1.5"><div className="skeleton h-4 w-40 rounded" /><div className="skeleton h-3 w-full rounded" /><div className="skeleton h-2.5 w-28 rounded" /></div></div>)}</div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-14">
            <Bell className="w-10 h-10 text-text-muted mx-auto mb-2 opacity-30" />
            <p className="text-text-secondary text-sm">{filter === "unread" ? "No unread notifications" : "No notifications yet"}</p>
            <p className="text-text-muted text-[10px] mt-0.5">Alerts will appear here when detected</p>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {displayed.map((n, i) => {
              const data = n.data ?? {};
              const isUnread = !n.read_at;
              return (
                <div key={n.id} className={`flex items-start gap-3 px-4 py-3.5 transition-colors ${isUnread ? "bg-accent/[0.02] hover:bg-accent/[0.04]" : "hover:bg-white/[0.01]"}`}>
                  <div className="pt-1.5 shrink-0"><span className={`w-1.5 h-1.5 rounded-full block ${isUnread ? "bg-accent" : "bg-transparent"}`} /></div>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    data.severity === "CRITICAL" ? "bg-severity-critical/10 border-severity-critical/15" : data.severity === "HIGH" ? "bg-severity-high/10 border-severity-high/15" : "bg-severity-medium/10 border-severity-medium/15"
                  }`}><AlertTriangle className={`w-4 h-4 ${data.severity === "CRITICAL" ? "text-severity-critical" : data.severity === "HIGH" ? "text-severity-high" : "text-severity-medium"}`} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <SeverityBadge severity={data.severity} />
                      <span className="text-[10px] bg-surface/60 text-text-muted px-1.5 py-0.5 rounded font-mono border border-border-subtle">{data.level}</span>
                      <span className="text-[10px] text-text-muted">{data.classification}</span>
                    </div>
                    <p className="text-text-primary text-[12px]">{data.message}</p>
                    <div className="flex items-center gap-2.5 mt-1.5 text-[10px] text-text-muted">
                      <span className="flex items-center gap-1"><Server className="w-2.5 h-2.5" /> {data.server}</span>
                      <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> {new Date(n.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                  {isUnread && (
                    <button onClick={() => markOne(n.id)} className="mt-1 p-1.5 rounded-md text-text-muted hover:text-accent hover:bg-accent/5 transition-all shrink-0" title="Mark as read">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
