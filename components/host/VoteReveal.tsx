"use client";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { View } from "@/lib/game/types";
import { Avatar } from "@/components/Avatar";
import { sfx } from "@/lib/client/sfx";

type Stage = "intro" | "ballots" | "accuse" | "question" | "answer";

export function VoteReveal({ view, onContinue, busy }: { view: View; onContinue: () => void; busy: boolean }) {
  const r = view.round!;
  const byId = Object.fromEntries(view.players.map((p) => [p.id, p]));
  const shown = r.order.filter((id) => byId[id] && r.players.includes(id));
  const votes = r.votes ?? {};
  const voters = shown.filter((id) => votes[id] && byId[votes[id]]);
  const accused = r.accusedId ? byId[r.accusedId] : null;
  const odd = r.oddId ? byId[r.oddId] : null;
  const caught = !!accused && accused.id === r.oddId;

  const [stage, setStage] = useState<Stage>("intro");
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    sfx.drumroll(1.4);
    let t = 1600;
    at(t, () => setStage("ballots"));
    voters.forEach((_, i) => {
      at(t + 300 + i * 750, () => {
        setRevealed(i + 1);
        sfx.vote();
      });
    });
    t += 300 + voters.length * 750 + 600;
    at(t, () => {
      setStage("accuse");
      sfx.boom();
    });
    t += 2200;
    at(t, () => {
      setStage("question");
      sfx.drumroll(1.8);
    });
    t += 2000;
    at(t, () => {
      setStage("answer");
      sfx.boom();
      setTimeout(() => (caught ? sfx.win() : sfx.sneaky()), 300);
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.number]);

  const tally: Record<string, string[]> = {};
  voters.slice(0, revealed).forEach((v) => (tally[votes[v]] ??= []).push(v));

  const headline = (() => {
    if (stage === "intro") return "The votes are in…";
    if (stage === "ballots") return "Let's see who you picked…";
    if (stage === "accuse") return accused ? `The finger points at ${accused.name}!` : "It's a tie! Nobody gets the blame…";
    if (stage === "question") return accused ? `Was ${accused.name} the Odd One Out?` : "So who WAS the Odd One Out?";
    if (caught) return "YES! Caught red-handed! 🎯";
    return accused ? `Nope! ${accused.name} was innocent 😬` : `It was ${odd?.name}! 🕵️`;
  })();

  return (
    <div className="flex flex-1 flex-col items-center gap-8">
      <AnimatePresence mode="wait">
        <motion.h2
          key={headline}
          className={`text-center font-display text-5xl font-bold ${stage === "answer" ? (caught ? "text-mint" : "text-hot") : ""}`}
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          {headline}
        </motion.h2>
      </AnimatePresence>

      <LayoutGroup>
        <div className="flex flex-wrap items-start justify-center gap-6">
          {shown.map((id) => {
            const p = byId[id];
            const isAccused = (stage === "accuse" || stage === "question" || stage === "answer") && accused?.id === id;
            const isOddReveal = stage === "answer" && id === r.oddId;
            const fade = (stage === "accuse" || stage === "question") && accused && !isAccused;
            const ballotSent = voters.indexOf(id) > -1 && voters.indexOf(id) < revealed;
            return (
              <motion.div
                key={id}
                layout
                className={`relative flex w-44 flex-col items-center gap-2 rounded-3xl p-4 ${
                  isOddReveal ? "bg-hot/25 ring-4 ring-hot" : isAccused ? "bg-white/20 ring-4 ring-pop" : "glass"
                }`}
                animate={{
                  scale: isAccused || isOddReveal ? 1.12 : 1,
                  opacity: fade ? 0.35 : 1,
                  y: isAccused || isOddReveal ? -10 : 0,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              >
                <Avatar player={p} size={76} wobble={isOddReveal} />
                <div className="max-w-full truncate font-display text-lg font-semibold">{p.name}</div>
                {r.clues[id] ? (
                  <div className="rounded-lg bg-white px-2 py-0.5 font-display font-bold text-ink">{r.clues[id]}</div>
                ) : (
                  <div className="text-sm text-white/40">no clue</div>
                )}
                {/* ballot waiting to be revealed */}
                <div className="h-7">
                  {votes[id] && !ballotSent && stage !== "intro" && (
                    <motion.div layoutId={`ballot-${id}`} className="opacity-80">
                      <Avatar player={p} size={26} />
                    </motion.div>
                  )}
                </div>
                {/* votes received */}
                <div className="flex min-h-9 flex-wrap justify-center gap-1">
                  {(tally[id] ?? []).map((v) => (
                    <motion.div key={v} layoutId={`ballot-${v}`} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
                      <Avatar player={byId[v]} size={30} />
                    </motion.div>
                  ))}
                </div>
                {(tally[id]?.length ?? 0) > 0 && (
                  <motion.div
                    key={tally[id].length}
                    className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-pop font-display text-lg font-bold text-ink"
                    initial={{ scale: 1.8 }}
                    animate={{ scale: 1 }}
                  >
                    {tally[id].length}
                  </motion.div>
                )}
                <AnimatePresence>
                  {isOddReveal && (
                    <motion.div
                      className="absolute -bottom-4 rotate-[-6deg] rounded-lg border-4 border-hot bg-ink px-3 py-1 font-display text-lg font-black uppercase tracking-wider text-hot"
                      initial={{ scale: 3, opacity: 0, rotate: -30 }}
                      animate={{ scale: 1, opacity: 1, rotate: -6 }}
                      transition={{ type: "spring", stiffness: 400, damping: 14 }}
                    >
                      Odd One!
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence>
        {stage === "answer" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
            <button className="btn btn-primary px-10 py-4 text-2xl" onClick={onContinue} disabled={busy}>
              {caught ? "Their last chance →" : "See results →"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
