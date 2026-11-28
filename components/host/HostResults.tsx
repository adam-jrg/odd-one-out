"use client";
import { motion } from "motion/react";
import { useEffect } from "react";
import type { View } from "@/lib/game/types";
import { Avatar } from "@/components/Avatar";
import { Leaderboard } from "@/components/Leaderboard";
import { WordGrid } from "@/components/WordGrid";
import { burst, rain } from "@/components/confetti";
import { sfx } from "@/lib/client/sfx";

export function HostResults({
  view,
  onNext,
  onEnd,
  busy,
}: {
  view: View;
  onNext: () => void;
  onEnd: () => void;
  busy: boolean;
}) {
  const r = view.round!;
  const odd = view.players.find((p) => p.id === r.oddId);
  const oddName = odd?.name ?? "The Odd One";
  const secret = r.secretIndex != null ? r.words[r.secretIndex] : "?";
  const guess = r.guessIndex != null ? r.words[r.guessIndex] : null;

  useEffect(() => {
    if (r.outcome === "caught") {
      burst();
      sfx.win();
    } else if (r.outcome === "guessed" || r.outcome === "escaped") sfx.sneaky();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.number]);

  const { title, sub, color } = (() => {
    switch (r.outcome) {
      case "caught":
        return {
          title: "The group wins! 🎉",
          sub: guess ? `${oddName} guessed "${guess}"… wrong!` : `${oddName} ran out of time!`,
          color: "text-mint",
        };
      case "guessed":
        return { title: `Sneaky! ${oddName} escapes 🦊`, sub: `Caught… but guessed the secret word!`, color: "text-pop" };
      case "escaped":
        return { title: `${oddName} got away with it! 🕵️`, sub: "Nobody spotted the Odd One Out.", color: "text-hot" };
      default:
        return { title: "Round cancelled", sub: "The Odd One left the game.", color: "text-white" };
    }
  })();

  return (
    <div className="grid flex-1 gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="flex flex-col gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring" }}>
          <h2 className={`font-display text-6xl font-bold ${color}`}>{title}</h2>
          <p className="mt-2 font-display text-2xl text-muted">{sub}</p>
        </motion.div>

        <div className="flex items-center gap-5">
          {odd && <Avatar player={odd} size={84} />}
          <div className="font-display text-2xl">
            <div className="text-muted">The secret word was</div>
            <motion.div
              className="text-5xl font-bold text-pop"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.4 }}
            >
              {secret}
            </motion.div>
          </div>
        </div>

        <div className="glass rounded-3xl p-5">
          <p className="mb-3 font-display text-lg text-muted">
            {r.topicEmoji} {r.topicName}
          </p>
          <WordGrid
            words={r.words}
            highlight={r.secretIndex}
            wrong={r.guessIndex !== r.secretIndex ? r.guessIndex : null}
          />
        </div>
      </div>

      <div className="flex flex-col">
        <h3 className="mb-3 font-display text-3xl font-semibold">Scores</h3>
        <Leaderboard players={view.players} deltas={r.deltas} />
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn btn-primary flex-1 py-4 text-xl" onClick={onNext} disabled={busy || view.players.length < 3}>
            Next round ▶
          </button>
          <button
            className="btn btn-ghost py-4"
            onClick={() => {
              rain(2);
              onEnd();
            }}
            disabled={busy}
          >
            End game
          </button>
        </div>
        {view.players.length < 3 && <p className="mt-2 text-sm text-hot">Need at least 3 players for another round.</p>}
      </div>
    </div>
  );
}

export function HostFinal({ view, onPlayAgain, busy }: { view: View; onPlayAgain: () => void; busy: boolean }) {
  const sorted = [...view.players].sort((a, b) => b.score - a.score);
  const podium = [sorted[1], sorted[0], sorted[2]];
  const heights = [180, 250, 130];
  const places = [2, 1, 3];

  useEffect(() => {
    burst();
    sfx.win();
    const t = setTimeout(() => rain(3), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center gap-8">
      <motion.h2
        className="font-display text-7xl font-bold"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring" }}
      >
        {(() => {
          const winners = sorted.filter((p) => p.score === sorted[0]?.score);
          if (winners.length === 1) return <><span className="text-gradient">{winners[0].name}</span> wins! 🏆</>;
          const names = winners.map((p) => p.name);
          return <>It&apos;s a tie! <span className="text-gradient">{names.slice(0, -1).join(", ")} &amp; {names.at(-1)}</span> 🏆</>;
        })()}
      </motion.h2>

      <div className="flex items-end justify-center gap-4">
        {podium.map((p, i) =>
          p ? (
            <div key={p.id} className="flex w-48 flex-col items-center">
              <motion.div
                initial={{ y: -200, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.6 + (2 - i) * 0.4 }}
                className="mb-3 flex flex-col items-center"
              >
                <Avatar player={p} size={places[i] === 1 ? 110 : 84} wobble={places[i] === 1} />
                <div className="mt-2 max-w-full truncate font-display text-2xl font-semibold">{p.name}</div>
                <div className="font-display text-xl text-muted">{p.score} pt{p.score === 1 ? "" : "s"}</div>
              </motion.div>
              <motion.div
                className="grid w-full place-items-start justify-center rounded-t-3xl pt-4 font-display text-6xl font-bold text-ink"
                style={{
                  background:
                    places[i] === 1 ? "linear-gradient(#ffd23f,#ff8a3d)" : places[i] === 2 ? "linear-gradient(#e5e7f5,#a7a9c9)" : "linear-gradient(#ffb27a,#c46a35)",
                }}
                initial={{ height: 0 }}
                animate={{ height: heights[i] }}
                transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.2 + (2 - i) * 0.4 }}
              >
                {places[i]}
              </motion.div>
            </div>
          ) : null,
        )}
      </div>

      {sorted.length > 3 && (
        <div className="w-full max-w-xl">
          <Leaderboard players={sorted.slice(3)} compact offset={3} />
        </div>
      )}

      <button className="btn btn-primary px-10 py-4 text-2xl" onClick={onPlayAgain} disabled={busy}>
        Play again ↻
      </button>
    </div>
  );
}
