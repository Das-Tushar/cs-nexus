"use client";

import React, { useRef } from "react";
import { useScroll, useTransform, motion, cubicBezier } from "framer-motion";

const TIMELINE_EVENTS = [
  { year: "1969", title: "UNIX Created", desc: "Development of UNIX begins at Bell Labs." },
  { year: "1981", title: "MS-DOS", desc: "Microsoft introduces MS-DOS for IBM PCs." },
  { year: "1984", title: "Mac OS", desc: "Apple introduces the Macintosh with a graphical user interface." },
  { year: "1991", title: "Linux Kernel", desc: "Linus Torvalds releases the first version of the Linux kernel." },
  { year: "2007", title: "iOS", desc: "Apple launches iOS (then iPhone OS), revolutionizing mobile." },
  { year: "2024", title: "AI Integration", desc: "Operating Systems natively integrate AI (Copilot, Apple Intelligence)." },
];

export function Timeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  return (
    <div ref={containerRef} className="py-24 space-y-32 relative max-w-4xl mx-auto">
      {/* 3D Scrolling Central Line */}
      <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-blue-500 to-transparent -translate-x-1/2 opacity-30" />
      
      <motion.div
        className="absolute left-1/2 top-0 bottom-0 w-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] origin-top -translate-x-1/2"
        style={{ scaleY: scrollYProgress }}
      />

      {TIMELINE_EVENTS.map((item, index) => {
        const isEven = index % 2 === 0;
        return (
          <TimelineItem
            key={index}
            item={item}
            isEven={isEven}
          />
        );
      })}
    </div>
  );
}

interface TimelineEvent {
  year: string;
  title: string;
  desc: string;
}

function TimelineItem({ item, isEven }: { item: TimelineEvent; isEven: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const xOffset = isEven ? 100 : -100;
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [xOffset, 0], { ease: cubicBezier(0.17, 0.67, 0.83, 0.67) });
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const rotateY = useTransform(scrollYProgress, [0, 1], [isEven ? -15 : 15, 0]);

  return (
    <div ref={ref} className={`flex items-center w-full ${isEven ? 'justify-start' : 'justify-end'} relative`}>
      {/* Date floating in the center */}
      <motion.div
        style={{ opacity, scale }}
        className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center w-20 h-20 rounded-full bg-white dark:bg-gray-900 border-4 border-blue-500 text-blue-600 dark:text-blue-400 font-bold z-10 shadow-xl"
      >
        {item.year}
      </motion.div>

      {/* Content Card */}
      <motion.div
        style={{ opacity, x, scale, rotateY }}
        className={`w-full md:w-5/12 ${isEven ? 'md:mr-auto pr-8 md:pr-16' : 'md:ml-auto pl-8 md:pl-16'} perspective-1000`}
      >
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
          <div className="md:hidden text-blue-500 font-bold mb-2">{item.year}</div>
          <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500 mb-2">
            {item.title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300">
            {item.desc}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
