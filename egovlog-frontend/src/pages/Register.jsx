import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Eye, EyeOff, AlertCircle, Loader2,
  Lock, Mail, Fingerprint, User
} from "lucide-react";

export default function Register() {
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [passwordConfirm, setPwdCnf] = useState("");
  const [showPassword, setShowPwd]  = useState(false);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [focused, setFocused]       = useState(null);
  const { register } = useAuth();
  const navigate    = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== passwordConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password, passwordConfirm);
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] flex relative overflow-hidden justify-center">

      {/* ═══ RIGHT PANEL – Register Form ══════════════════════════════════ */}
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
          <div className="text-center mb-8">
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
                  <h2 className="text-[18px] font-bold text-text-primary font-display">Create Account</h2>
                  <p className="text-text-muted text-[12px]">Register to access the dashboard</p>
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
              {/* Name */}
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-2 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                      focused === "name" ? "text-accent" : "text-text-muted"
                    }`}
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocused("name")}
                    onBlur={() => setFocused(null)}
                    placeholder="John Doe"
                    required
                    className="input-premium w-full pl-10"
                  />
                </div>
              </div>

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
                    placeholder="user@egovlog.in"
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

              {/* Confirm Password */}
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-2 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                      focused === "passwordConfirm" ? "text-accent" : "text-text-muted"
                    }`}
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordConfirm}
                    onChange={(e) => setPwdCnf(e.target.value)}
                    onFocus={() => setFocused("passwordConfirm")}
                    onBlur={() => setFocused(null)}
                    placeholder="••••••••••"
                    required
                    className="input-premium w-full pl-10 pr-11"
                  />
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2.5 text-[13px]">
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Shield size={15} />
                    Register
                  </>
                )}
              </button>
            </form>
            
            {/* Login Link */}
            <div className="mt-6 pt-5 border-t border-border-subtle text-center">
              <p className="text-text-muted text-[12px]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-accent hover:text-accent-bright font-semibold transition-colors"
                >
                  Sign In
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
