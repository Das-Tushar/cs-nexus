"use client";

import React from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
  Database, Globe, Terminal, 
  Brain, Code2
} from "lucide-react";

// 1. Define the Nodes (Historical & Course)
const SKILL_TREE_NODES = [
  // Clickable Course Nodes
  { id: "c-programming", slug: "c-programming", label: "C Programming", type: "course", icon: Terminal, x: 20, y: 22, color: "from-blue-500 to-cyan-400", desc: "Low-Level Languages" },
  { id: "dbms", slug: "dbms", label: "DBMS", type: "course", icon: Database, x: 80, y: 22, color: "from-emerald-500 to-teal-400", desc: "Data Management" },
  { id: "python-programming", slug: "python_programming", label: "Python", type: "course", icon: Code2, x: 50, y: 22, color: "from-yellow-500 to-amber-400", desc: "General Purpose" },
  { id: "web-development", slug: "web_development", label: "Web Dev", type: "course", icon: Globe, x: 35, y: 57, color: "from-orange-500 to-amber-400", desc: "Global Connectivity" },
  { id: "machine-learning", slug: "machine-learning", label: "Machine Learning", type: "course", icon: Brain, x: 65, y: 57, color: "from-purple-500 to-pink-400", desc: "Advanced Computing" },
];

// 2. Define the Connections
const CONNECTIONS = [
  { from: "c-programming", to: "python-programming" },
  { from: "python-programming", to: "dbms" },
  { from: "c-programming", to: "web-development" },
  { from: "dbms", to: "machine-learning" },
  { from: "python-programming", to: "web-development" },
  { from: "web-development", to: "machine-learning" },
];

export function SkillTree() {
  const router = useRouter();

  return (
    <div className="relative w-full h-[700px] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-inner">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(#e5e7eb 1px, transparent 1px)", backgroundSize: "40px 40px", opacity: 0.3 }} />
      <div className="absolute inset-0 dark:hidden" style={{ backgroundImage: "radial-gradient(#374151 1px, transparent 1px)", backgroundSize: "40px 40px", opacity: 0.05 }} />

      {/* SVG Connection Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {CONNECTIONS.map((conn, index) => {
          const fromNode = SKILL_TREE_NODES.find(n => n.id === conn.from);
          const toNode = SKILL_TREE_NODES.find(n => n.id === conn.to);
          
          if (!fromNode || !toNode) return null;

          return (
            <motion.line
              key={`${conn.from}-${conn.to}`}
              x1={`${fromNode.x}%`} y1={`${fromNode.y}%`} 
              x2={`${toNode.x}%`} y2={`${toNode.y}%`}
              stroke="currentColor" 
              className="text-gray-300 dark:text-gray-700" 
              strokeWidth="2" 
              strokeDasharray="6,6"
              initial={{ pathLength: 0 }} 
              animate={{ pathLength: 1 }} 
              transition={{ duration: 1.5, delay: index * 0.2 }}
            />
          );
        })}
      </svg>

      {/* Nodes */}
      {SKILL_TREE_NODES.map((node, index) => {
        const Icon = node.icon;
        const isCourse = node.type === "course";

        return (
          <motion.div
            key={node.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 ${isCourse ? 'cursor-pointer z-20' : 'cursor-default z-10'}`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", delay: 0.3 + index * 0.15, bounce: 0.5 }}
            whileHover={isCourse ? { scale: 1.05 } : {}}
            whileTap={isCourse ? { scale: 0.95 } : {}}
            onClick={() => isCourse && node.slug && router.push(`/courses/${node.slug}`)}
          >
            <div className={`relative p-4 rounded-2xl bg-gradient-to-br ${node.color} shadow-lg text-white flex flex-col items-center justify-center gap-1 w-36 h-36 ${!isCourse && 'opacity-80 grayscale-[30%]'}`}>
              <div className="absolute inset-0 bg-white/10 rounded-2xl mix-blend-overlay backdrop-blur-sm" />
              
              <Icon size={28} className="relative z-10 drop-shadow-md mb-1" />
              <span className="relative z-10 text-sm font-bold text-center leading-tight drop-shadow-md">{node.label}</span>
              <span className="relative z-10 text-[10px] font-medium text-white/80 text-center mt-1 uppercase tracking-wider">{node.desc}</span>
              
              {/* Pulse effect only for course nodes */}
              {isCourse && (
                <motion.div
                    className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${node.color} opacity-40 -z-10`}
                    animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
