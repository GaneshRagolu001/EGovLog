import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { motion } from "framer-motion";

export default function Layout({ title, children }) {
  return (
    <div className="flex min-h-screen bg-[#070B14] overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar title={title} />
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 p-8 overflow-y-auto"
        >
          <div className="max-w-[1440px] mx-auto">
            {children}
          </div>
        </motion.main>
      </div>
    </div>
  );
}