"use client";
import { AnimatePresence, motion } from "motion/react";
import type { PublicPlayer } from "@/lib/game/types";
import { Avatar } from "./Avatar";

export function Leaderboard({
  players,
  deltas,
  compact = false,
  offset = 0,
}: {
  players: PublicPlayer[];
  deltas?: Record<string, number> | null;
  compact?: boolean;
  offset?: number;
}) {
  const sorted = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return (
    <ol className="flex flex-col gap-2">
      {sorted.map((p, i) => {
        const d = deltas?.[p.id] ?? 0;
        return (
          <motion.li
            layout
            key={p.id}
            className={`glass flex items-center gap-3 rounded-2xl ${compact ? "px-3 py-2" : "px-4 py-3"}`}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <span className="w-6 text-center font-display text-lg font-bold text-white/60">{offset + i + 1}</span>
            <Avatar player={p} size={compact ? 34 : 44} />
            <span className={`flex-1 truncate font-display font-semibold ${compact ? "text-base" : "text-xl"}`}>{p.name}</span>
            <AnimatePresence>
              {d > 0 && (
                <motion.span
                  className="rounded-full bg-mint px-2.5 py-0.5 font-display text-sm font-bold text-ink"
                  initial={{ scale: 0, y: 10 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", delay: 0.6 + i * 0.1 }}
                >
                  +{d}
                </motion.span>
              )}
            </AnimatePresence>
            <motion.span
              key={p.score}
              className={`min-w-10 text-right font-display font-bold tabular-nums ${compact ? "text-xl" : "text-3xl"}`}
              initial={{ scale: 1.6, color: "#ffd23f" }}
              animate={{ scale: 1, color: "#ffffff" }}
              transition={{ duration: 0.6 }}
            >
              {p.score}
            </motion.span>
          </motion.li>
        );
      })}
    </ol>
  );
}
