"use client";
import { motion } from "motion/react";

export function WordGrid({
  words,
  highlight = null,
  wrong = null,
  onPick,
  selected = null,
  size = "md",
  stagger = true,
}: {
  words: string[];
  highlight?: number | null;
  wrong?: number | null;
  onPick?: (i: number) => void;
  selected?: number | null;
  size?: "sm" | "md" | "lg";
  stagger?: boolean;
}) {
  const text = size === "lg" ? "text-xl sm:text-2xl py-4" : size === "sm" ? "text-[11px] sm:text-xs py-1.5" : "text-sm sm:text-base py-3";
  return (
    <div className={`grid grid-cols-4 ${size === "sm" ? "gap-1" : "gap-2"}`}>
      {words.map((w, i) => {
        const isSecret = highlight === i;
        const isWrong = wrong === i;
        const isSel = selected === i;
        return (
          <motion.button
            key={w}
            type="button"
            disabled={!onPick}
            onClick={() => onPick?.(i)}
            initial={stagger ? { opacity: 0, scale: 0.6, y: 10 } : false}
            animate={{ opacity: 1, scale: isSecret ? 1.06 : 1, y: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 22, delay: stagger ? i * 0.03 : 0 }}
            whileTap={onPick ? { scale: 0.92 } : undefined}
            className={`relative rounded-xl px-1 text-center font-display font-medium leading-tight transition-colors ${text} ${
              isSecret
                ? "bg-pop text-ink shadow-[0_0_30px_-4px_#ffd23f]"
                : isWrong
                  ? "bg-hot/80 text-white line-through"
                  : isSel
                    ? "bg-grape text-white ring-2 ring-white"
                    : "bg-white/8 text-white/90 ring-1 ring-white/10"
            } ${onPick ? "cursor-pointer hover:bg-white/15" : "cursor-default"}`}
          >
            {w}
          </motion.button>
        );
      })}
    </div>
  );
}
