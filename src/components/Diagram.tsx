"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Monitor, Server, Database, ShieldCheck, Cloud } from "lucide-react";
export function Diagram({ layers, slug }: { layers: string[]; slug: string }) {
  const [i, set] = useState(0);
  const entities: Record<string, string[]> = {
    flynget: ["Buyer", "Delivery request", "Traveler"],
    webtracker: ["Session", "Traffic dimensions", "Report"],
    "real-estate": ["Account", "Saved property", "Listing"],
  };
  const nodes = entities[slug];
  const labels = ["Client", "API", "Data", "Access", "Deployment"];
  return (
    <div className="panel">
      <div className="flow-path">
        {[Monitor, Server, Database, ShieldCheck, Cloud].map((Icon, k) => (
          <button
            key={k}
            className="flex items-center gap-2"
            aria-label={labels[k]}
            aria-pressed={i === k}
            onClick={() => set(k)}
          >
            <Icon size={16} />
            {labels[k]}
          </button>
        ))}
      </div>
      <motion.p
        className="my-5"
        aria-live="polite"
        key={i}
        initial={{ y: 6 }}
        animate={{ y: 0 }}
      >
        {layers[i]}
      </motion.p>
      {nodes && (
        <div className="entity">
          <small>Conceptual relationships · physical schema undocumented</small>
          <div>
            {nodes.map((n) => (
              <strong key={n}>{n}</strong>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
