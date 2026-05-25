import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { Shield, Loader2 } from "lucide-react";

export default function PrivateRoute({ children, requiredRole }) {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void relative overflow-hidden">
        {/* Background ambient */}
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/[0.03] rounded-full blur-[120px]" />
        </div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4 relative"
        >
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent/20 to-cyber-purple/20 flex items-center justify-center border border-border-subtle">
              <Shield className="w-7 h-7 text-accent" />
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-2"
            >
              <div className="w-full h-full rounded-2xl border-2 border-transparent border-t-accent/40" />
            </motion.div>
          </div>
          <div className="text-center">
            <p className="text-text-primary text-sm font-medium">Authenticating</p>
            <p className="text-text-muted text-xs mt-1">Verifying your credentials...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!token || !user) return <Navigate to="/login" replace />;

  if (requiredRole && !user?.roles?.some((r) => r.name === requiredRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
