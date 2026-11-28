"use client";
import { AnimatePresence, motion } from "motion/react";
import type { PublicPlayer, View } from "@/lib/game/types";
import { Avatar } from "@/components/Avatar";
import { WordGrid } from "@/components/WordGrid";

export function TopicHeader({ view, subtitle }: { view: View; subtitle?: string }) {
  const r = view.round!;
  return (
    <div className="flex items-center gap-4">
      <motion.div
        className="glass grid h-20 w-20 place-items-center rounded-3xl text-5xl"
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 14 }}
      >
        {r.topicEmoji}
      </motion.div>
      <div>
        <p className="font-display text-lg text-muted">
          Round {r.number} · {subtitle ?? "The topic is"}
        </p>
        <motion.h2
          className="font-display text-5xl font-bold"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {r.topicName}
        </motion.h2>
      </div>
    </div>
  );
}

function ClueTile({
  player,
  clue,
  state,
  badge,
  index,
}: {
  player: PublicPlayer;
  clue?: string | null;
  state: "done" | "current" | "waiting";
  badge?: React.ReactNode;
  index: number;
}) {
  return (
    <motion.li
      layout
      className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors ${
        state === "current" ? "bg-white/15 ring-2 ring-pop" : "bg-white/5"
      }`}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: state === "waiting" ? 0.55 : 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Avatar player={player} size={48} glow={state === "current"} wobble={state === "current"} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-display text-lg font-semibold">{player.name}</div>
        <div className="h-8">
          <AnimatePresence mode="wait">
            {clue !== undefined ? (
              <motion.div
                key="clue"
                className={`inline-block rounded-xl px-3 py-0.5 font-display text-2xl font-bold ${
                  clue === null ? "bg-white/10 text-white/50 text-base" : "bg-white text-ink"
                }`}
                initial={{ scale: 0, rotate: -12, x: -30 }}
                animate={{ scale: 1, rotate: 0, x: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
              >
                {clue === null ? "skipped" : clue}
              </motion.div>
            ) : state === "current" ? (
              <motion.div key="typing" className="flex h-8 items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <span className="typing-dot h-2.5 w-2.5 rounded-full bg-pop" />
                <span className="typing-dot h-2.5 w-2.5 rounded-full bg-pop" />
                <span className="typing-dot h-2.5 w-2.5 rounded-full bg-pop" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      {badge}
    </motion.li>
  );
}

const Check = () => (
  <motion.span
    className="grid h-8 w-8 place-items-center rounded-full bg-mint text-ink"
    initial={{ scale: 0, rotate: -90 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ type: "spring", stiffness: 500, damping: 15 }}
  >
    ✓
  </motion.span>
);

export function HostRound({ view, onAdvance, busy }: { view: View; onAdvance: () => void; busy: boolean }) {
  const r = view.round!;
  const byId = Object.fromEntries(view.players.map((p) => [p.id, p]));
  const order = r.order.filter((id) => byId[id]);
  const current = view.phase === "clues" ? r.order[r.turn] : null;

  let title: React.ReactNode;
  let action: string | null = null;
  if (view.phase === "reveal") {
    title = (
      <>
        <span className="mr-2">🤫</span>Check your phones! Hold your card to peek.
      </>
    );
    action = "Everyone's ready";
  } else if (view.phase === "clues") {
    title = (
      <>
        <span className="text-pop">{byId[current!]?.name}</span>, give us one word…
      </>
    );
    action = "Skip turn";
  } else if (view.phase === "voting") {
    title = <>🕵️ Who&apos;s the Odd One Out? Vote on your phones!</>;
    action = "Reveal votes now";
  }

  return (
    <div className="grid flex-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-6">
        <TopicHeader view={view} />
        <motion.div layout className="glass rounded-3xl p-5">
          <WordGrid words={r.words} size="lg" />
        </motion.div>
        <AnimatePresence mode="wait">
          <motion.p
            key={view.phase + (current ?? "")}
            className="font-display text-3xl font-semibold"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {title}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="flex flex-col">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-white/80">
            {view.phase === "reveal" && `Ready ${r.ready.length}/${r.players.length}`}
            {view.phase === "clues" && `Clues ${Math.min(r.turn, order.length)}/${order.length}`}
            {view.phase === "voting" && `Votes ${r.voted.length}/${r.players.length}`}
          </h3>
          {action && (
            <button className="btn btn-ghost px-4 py-2 text-sm" onClick={onAdvance} disabled={busy}>
              {action}
            </button>
          )}
        </div>
        <ul className="flex flex-col gap-2">
          {order.map((id, i) => {
            const p = byId[id];
            const done = id in r.clues;
            const state = view.phase === "clues" ? (id === current ? "current" : done ? "done" : "waiting") : "done";
            const badge =
              view.phase === "reveal" ? (r.ready.includes(id) ? <Check /> : <span className="text-2xl">👀</span>) :
              view.phase === "voting" ? (r.voted.includes(id) ? <Check /> : <span className="text-2xl">🤔</span>) :
              null;
            return (
              <ClueTile
                key={id}
                index={i}
                player={p}
                clue={done ? r.clues[id] : undefined}
                state={state}
                badge={badge}
              />
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function HostGuess({ view, onAdvance, busy }: { view: View; onAdvance: () => void; busy: boolean }) {
  const r = view.round!;
  const odd = view.players.find((p) => p.id === r.oddId);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
        {odd && <Avatar player={odd} size={140} glow wobble />}
      </motion.div>
      <div>
        <h2 className="font-display text-6xl font-bold">
          <span className="text-hot">{odd?.name ?? "The Odd One"}</span> was caught!
        </h2>
        <p className="mt-3 font-display text-3xl text-muted">…but they get one last chance. Can they guess the secret word?</p>
      </div>
      <motion.div
        className="glass w-full max-w-4xl rounded-3xl p-5"
        animate={{ boxShadow: ["0 0 0px #ff5d8f00", "0 0 60px #ff5d8f88", "0 0 0px #ff5d8f00"] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <WordGrid words={r.words} size="lg" />
      </motion.div>
      <p className="shimmer font-display text-2xl">Thinking…</p>
      <button className="btn btn-ghost px-4 py-2 text-sm" onClick={onAdvance} disabled={busy}>
        Out of time
      </button>
    </div>
  );
}
