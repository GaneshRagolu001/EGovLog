import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Eye, EyeOff, AlertCircle, Loader2,
  Lock, Mail, Fingerprint, Activity, Server, Cpu,
} from "lucide-react";

/* Animated metric */
function LiveMetric({ label, value, color }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`text-lg font-bold font-display ${color}`}>{value}</span>
      <span className="text-[9px] text-text-muted uppercase tracking-wider mt-0.5">{label}</span>
    </div>
  );
}

export default function Login() {
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPassword, setShowPwd]  = useState(false);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [focused, setFocused]       = useState(null);
  const { login }   = useAuth();
  const navigate    = useNavigate();

  /* Animated counter */
  const [count, setCount] = useState({ threats: 0, servers: 0, logs: 0 });
  useEffect(() => {
    const t = setTimeout(() => setCount({ threats: 1247, servers: 38, logs: 98432 }), 600);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex relative overflow-hidden">

      {/* ═══ LEFT PANEL – Branding ══════════════════════════════════════ */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0">
        </div>

        {/* Grid lines */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="absolute w-px bg-gradient-to-b from-transparent via-accent/5 to-transparent" style={{ left: `${20 + i * 15}%`, top: 0, bottom: 0 }} />
          ))}
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-neon-purple flex items-center justify-center shadow-lg shadow-accent/25">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <span className="text-text-primary font-bold text-xl font-display tracking-tight">EGovLog</span>
              <span className="ml-2 text-accent text-[10px] font-bold uppercase tracking-widest">Shield</span>
            </div>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            <p className="text-accent text-[11px] font-semibold uppercase tracking-[0.2em] mb-4">
              AI-Powered E-Governance Security
            </p>
            <h1 className="text-6xl font-bold leading-[1.05] tracking-tight">
              Secure Governance
              <br />
              <span className="text-white/60">
                Through Intelligent Monitoring
              </span>
            </h1>
            <p className="text-text-secondary text-[15px] leading-relaxed mt-4 max-w-md">
              Real-time threat detection, intelligent log analysis, and enterprise-grade
              cybersecurity monitoring — all in one unified platform.
            </p>
          </motion.div>

          {/* Live Stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="inline-flex items-center gap-8 px-6 py-4 rounded-2xl bg-surface/40 border border-border-subtle backdrop-blur-sm"
          >
            <LiveMetric label="Threats Blocked" value={count.threats.toLocaleString()} color="text-severity-critical" />
            <div className="w-px h-8 bg-border-subtle" />
            <LiveMetric label="Servers Active" value={count.servers} color="text-neon-green" />
            <div className="w-px h-8 bg-border-subtle" />
            <LiveMetric label="Logs Analyzed" value={count.logs.toLocaleString()} color="text-accent-bright" />
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="space-y-3"
          >
            {[
              { icon: Activity,  text: "Real-time log ingestion & threat correlation"     },
              { icon: Cpu,       text: "AI-based anomaly detection & classification"       },
              { icon: Server,    text: "Multi-server infrastructure monitoring"            },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-accent/8 border border-accent/12 flex items-center justify-center shrink-0">
                  <f.icon size={13} className="text-accent" />
                </div>
                <span className="text-text-secondary text-[13px]">{f.text}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom badge */}
        <div className="relative z-10">
          <span className="text-text-muted text-[11px]">
            AICTE E-Governance Initiative · Secured by EGovLog v3.0
          </span>
        </div>
      </div>

      {/* Divider */}
      <div className="hidden lg:block w-px bg-gradient-to-b from-transparent via-border-default to-transparent" />

      {/* ═══ RIGHT PANEL – Login Form ══════════════════════════════════ */}
      <div className="w-full lg:w-[480px] flex items-center justify-center p-8 relative">
        {/* Background */}
        <div className="absolute inset-0 bg-abyss/50">
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[400px]"
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-neon-purple mb-4 shadow-xl shadow-accent/25">
              <Shield size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold font-display gradient-text">EGovLog</h1>
          </div>

          {/* Form Card */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.04] backdrop-blur-2xl p-10 shadow-2xl">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-accent/8 border border-accent/15 flex items-center justify-center">
                  <Fingerprint size={16} className="text-accent" />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-text-primary font-display">Secure Sign In</h2>
                  <p className="text-text-muted text-[12px]">Access your monitoring dashboard</p>
                </div>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="alert-critical flex items-center gap-3">
                    <AlertCircle size={15} className="text-severity-critical shrink-0" />
                    <p className="text-severity-critical text-[13px]">{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-2 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                      focused === "email" ? "text-accent" : "text-text-muted"
                    }`}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused(null)}
                    placeholder="admin@egovlog.in"
                    required
                    className="input-premium w-full pl-10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-2 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                      focused === "password" ? "text-accent" : "text-text-muted"
                    }`}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused(null)}
                    placeholder="••••••••••"
                    required
                    className="input-premium w-full pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors p-0.5"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2.5 text-[13px]">
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Shield size={15} />
                    Secure Sign In
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-6 pt-5 border-t border-border-subtle text-center">
              <p className="text-text-muted text-[12px]">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="text-accent hover:text-accent-bright font-semibold transition-colors"
                >
                  Register here
                </button>
              </p>
            </div>
          </div>

          <p className="text-center text-text-muted text-[10px] mt-5 tracking-wider">
            Secured · End-to-End Encrypted · Zero Trust Architecture
          </p>
        </motion.div>
      </div>
    </div>
  );
}