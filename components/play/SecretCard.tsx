"use client";
import { motion } from "motion/react";
import { useState } from "react";
import type { View } from "@/lib/game/types";
import { WordGrid } from "@/components/WordGrid";

/** Hold-to-peek card so people sitting next to you can't see your secret. */
export function SecretCard({ view, onSeen, compact = false }: { view: View; onSeen?: () => void; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const r = view.round!;
  const me = view.me!;
  const secret = me.secretIndex != null ? r.words[me.secretIndex] : null;

  const show = () => {
    setOpen(true);
    navigator.vibrate?.(15);
    onSeen?.();
  };
  const hide = () => setOpen(false);

  const h = compact ? 300 : 420;

  return (
    <div className="no-callout w-full select-none" style={{ perspective: 1200 }}>
      <motion.div
        className="relative w-full cursor-pointer"
        style={{ height: h, transformStyle: "preserve-3d" }}
        animate={{ rotateY: open ? 180 : 0, scale: open ? 1.02 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        onPointerDown={(e) => {
          e.preventDefault();
          show();
        }}
        onPointerUp={hide}
        onPointerLeave={hide}
        onPointerCancel={hide}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Back of card */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] border border-white/15 p-6 text-center"
          style={{
            backfaceVisibility: "hidden",
            background:
              "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.05) 0 12px, transparent 12px 24px), linear-gradient(145deg, #6d3bff, #ff3d8b)",
            boxShadow: "0 25px 60px -20px rgb(109 59 255 / 0.8)",
          }}
        >
          <motion.div
            className="text-6xl"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          >
            👆
          </motion.div>
          <div className="font-display text-3xl font-bold">Hold to peek</div>
          <div className="text-white/80">Keep it hidden from everyone else!</div>
        </div>

        {/* Front of card */}
        <div
          className="absolute inset-0 flex flex-col gap-3 overflow-hidden rounded-[2rem] bg-[#1a1438] p-4 ring-1 ring-white/15"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="text-center font-display text-lg text-muted">
            {r.topicEmoji} {r.topicName}
          </div>
          {me.isOdd ? (
            <div className="text-center">
              <div className="text-4xl">🕵️</div>
              <div className="font-display text-2xl font-bold text-hot">You&apos;re the Odd One Out!</div>
              <div className="text-sm text-muted">You don&apos;t know the word. Blend in!</div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-sm text-muted">The secret word is</div>
              <div className="font-display text-4xl font-bold text-pop">{secret}</div>
            </div>
          )}
          <div className="mt-auto">
            <WordGrid words={r.words} highlight={me.isOdd ? null : me.secretIndex} size="sm" stagger={false} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
