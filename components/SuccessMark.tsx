"use client";

import { motion } from "framer-motion";

/** Elegant teal success animation (visual only — no tracking). */
export default function SuccessMark() {
  return (
    <div className="relative mx-auto h-28 w-28" aria-hidden>
      <motion.span
        className="absolute inset-0 rounded-full bg-teal/10"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: [0.6, 1.25, 1], opacity: [0, 1, 1] }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.span
        className="absolute inset-3 rounded-full bg-teal shadow-[0_18px_40px_-14px_rgba(0,143,131,0.8)]"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 }}
      />
      <svg viewBox="0 0 52 52" className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)]">
        <motion.path
          d="M15 27.5 L22.5 34.5 L37.5 19"
          fill="none"
          stroke="#fff"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, delay: 0.45, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
