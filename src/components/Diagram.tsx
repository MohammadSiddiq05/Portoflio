"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Monitor, Server, Database } from "lucide-react";
export function Diagram({ layers }: { layers: string[] }) {
  const [i, set] = useState(0);
  return (
    <div className="panel">
      <div className="filters">
        {[Monitor, Server, Database].map((Icon, k) => (
          <button
            key={k}
            className="flex items-center gap-2"
            aria-pressed={i === k}
            onClick={() => set(k)}
          >
            <Icon size={16} />
            {["Client", "API", "Data"][k]}
          </button>
        ))}
      </div>
      <motion.p
        aria-live="polite"
        key={i}
        initial={{ y: 6 }}
        animate={{ y: 0 }}
      >
        {layers[i]}
      </motion.p>
    </div>
  );
}
