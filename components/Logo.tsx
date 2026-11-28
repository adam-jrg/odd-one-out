"use client";
import { motion } from "motion/react";

export function Logo({ size = "lg" }: { size?: "sm" | "lg" }) {
  const big = size === "lg";
  const letters = "Odd One Out".split("");
  return (
    <h1
      className={`font-display font-bold leading-none tracking-tight ${big ? "text-6xl sm:text-8xl" : "text-2xl"}`}
      aria-label="Odd One Out"
    >
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          className={`inline-block ${ch === " " ? "w-[0.3em]" : ""} ${i >= 8 ? "text-gradient" : ""}`}
          initial={big ? { y: -60, opacity: 0, rotate: -20 } : false}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.1 + i * 0.05 }}
          whileHover={big ? { y: -8, rotate: i % 2 ? 6 : -6 } : undefined}
        >
          {ch}
        </motion.span>
      ))}
    </h1>
  );
}
