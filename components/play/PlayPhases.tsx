"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { PlayerAction, PublicPlayer, View } from "@/lib/game/types";
import { Avatar } from "@/components/Avatar";
import { WordGrid } from "@/components/WordGrid";
import { SecretCard } from "./SecretCard";
import { burst } from "@/components/confetti";

type Act = (a: PlayerAction) => Promise<string | null>;

const Title = ({ children }: { children: React.ReactNode }) => (
  <motion.h2
    className="text-center font-display text-3xl font-bold leading-tight"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
  >
    {children}
  </motion.h2>
);

const Sub = ({ children }: { children: React.ReactNode }) => <p className="text-center text-muted">{children}</p>;

function useById(view: View) {
  return Object.fromEntries(view.players.map((p) => [p.id, p])) as Record<string, PublicPlayer>;
}

/* ---------------- Lobby ---------------- */

export function PlayLobby({ view }: { view: View }) {
  const me = view.players.find((p) => p.id === view.me!.id)!;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1, y: [0, -14, 0] }}
        transition={{ scale: { type: "spring", stiffness: 300, damping: 12 }, y: { duration: 2, repeat: Infinity, delay: 0.5 } }}
      >
        <Avatar player={me} size={140} />
      </motion.div>
      <div>
        <Title>You&apos;re in, {me.name}!</Title>
        <p className="shimmer mt-2 font-display text-xl">Waiting for the host to start…</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <AnimatePresence>
          {view.players.map((p) => (
            <motion.div key={p.id} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Avatar player={p} size={40} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Sub>{view.players.length} player{view.players.length === 1 ? "" : "s"} in the room</Sub>
    </div>
  );
}

export function PlaySitOut() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <motion.div className="text-7xl" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        ⏳
      </motion.div>
      <Title>Round in progress</Title>
      <Sub>You&apos;ll be dealt in next round. Watch the big screen and try to spot the Odd One!</Sub>
    </div>
  );
}

/* ---------------- Reveal ---------------- */

export function PlayReveal({ view, act }: { view: View; act: Act }) {
  const r = view.round!;
  const [seen, setSeen] = useState(false);
  const ready = r.ready.includes(view.me!.id);
  return (
    <div className="flex flex-1 flex-col items-center gap-5">
      <Title>Your secret card</Title>
      <SecretCard view={view} onSeen={() => setSeen(true)} />
      {ready ? (
        <motion.p className="font-display text-xl text-mint" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
          ✓ Ready! Waiting for others ({r.ready.length}/{r.players.length})
        </motion.p>
      ) : (
        <button className="btn btn-primary w-full py-4 text-xl" disabled={!seen} onClick={() => act({ type: "ready" })}>
          {seen ? "Got it!" : "Peek at your card first"}
        </button>
      )}
    </div>
  );
}

/* ---------------- Clues ---------------- */

export function PlayClues({ view, act }: { view: View; act: Act }) {
  const r = view.round!;
  const byId = useById(view);
  const myId = view.me!.id;
  const currentId = r.order[r.turn];
  const myTurn = currentId === myId;
  const myPos = r.order.indexOf(myId);
  const waitTurns = myPos - r.turn;
  const [word, setWord] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (myTurn) {
      navigator.vibrate?.([80, 60, 80]);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [myTurn]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!word.trim() || sending) return;
    setSending(true);
    const err = await act({ type: "clue", word });
    setSending(false);
    if (err) setError(err);
    else setWord("");
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <AnimatePresence mode="wait">
        {myTurn ? (
          <motion.form
            key="turn"
            onSubmit={submit}
            className="flex flex-col gap-3 rounded-3xl bg-gradient-to-br from-pop/25 to-hot/25 p-5 ring-2 ring-pop"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            <Title>Your turn! ✨</Title>
            <Sub>
              Type one word linked to the secret.
              {view.me!.isOdd ? " Bluff it!" : " Not too obvious…"}
            </Sub>
            <input
              ref={inputRef}
              value={word}
              onChange={(e) => {
                setWord(e.target.value.slice(0, 24));
                setError(null);
              }}
              placeholder="Your word"
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="send"
              className="rounded-2xl border border-line bg-black/40 px-5 py-4 text-center font-display text-3xl font-bold text-white placeholder:text-white/25 focus:border-pop focus:outline-none"
            />
            {error && <p className="text-center font-semibold text-hot">{error}</p>}
            <button className="btn btn-primary py-4 text-xl" disabled={!word.trim() || sending}>
              {sending ? "Sending…" : "Send it ➜"}
            </button>
          </motion.form>
        ) : (
          <motion.div key="wait" className="flex flex-col items-center gap-2 pt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {byId[currentId] && <Avatar player={byId[currentId]} size={64} wobble />}
            <Title>{byId[currentId]?.name ?? "Someone"} is thinking…</Title>
            <Sub>
              {myPos < r.turn ? "You've given your clue. Listen carefully!" : waitTurns === 1 ? "You're up next!" : `You're up in ${waitTurns} turns`}
            </Sub>
          </motion.div>
        )}
      </AnimatePresence>

      <ul className="flex flex-col gap-1.5">
        {r.order.map((id) =>
          byId[id] && id in r.clues ? (
            <motion.li
              key={id}
              className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Avatar player={byId[id]} size={32} />
              <span className="flex-1 truncate">{byId[id].name}</span>
              <span className="font-display text-lg font-bold">{r.clues[id] ?? <i className="text-white/40">skipped</i>}</span>
            </motion.li>
          ) : null,
        )}
      </ul>

      <div className="mt-auto">
        <p className="mb-2 text-center text-sm text-muted">Need a reminder? Hold your card.</p>
        <SecretCard view={view} compact />
      </div>
    </div>
  );
}

/* ---------------- Voting ---------------- */

export function PlayVoting({ view, act }: { view: View; act: Act }) {
  const r = view.round!;
  const byId = useById(view);
  const myId = view.me!.id;
  const myVote = view.me!.myVote;
  const candidates = r.order.filter((id) => id !== myId && byId[id]);
  const [pending, setPending] = useState<string | null>(null);

  async function vote(id: string) {
    setPending(id);
    navigator.vibrate?.(20);
    await act({ type: "vote", targetId: id });
    setPending(null);
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Title>Who&apos;s the Odd One Out? 🕵️</Title>
      <Sub>{view.me!.isOdd ? "Blend in — vote for someone else!" : "Tap who you think doesn't know the word"}</Sub>
      <ul className="flex flex-col gap-2">
        {candidates.map((id, i) => {
          const p = byId[id];
          const selected = (pending ?? myVote) === id;
          return (
            <motion.li key={id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <motion.button
                onClick={() => vote(id)}
                whileTap={{ scale: 0.96 }}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                  selected ? "bg-hot/30 ring-2 ring-hot" : "bg-white/7 ring-1 ring-white/10"
                }`}
              >
                <Avatar player={p} size={46} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-lg font-semibold">{p.name}</div>
                  <div className="text-sm text-muted">said “{r.clues[id] ?? "…"}”</div>
                </div>
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      className="text-3xl"
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                    >
                      👉
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.li>
          );
        })}
      </ul>
      <p className="text-center text-sm text-muted">
        {myVote ? "Vote in! You can change it until everyone's voted." : "Not voted yet"} · {r.voted.length}/{r.players.length} voted
      </p>
    </div>
  );
}

/* ---------------- Watching the big screen ---------------- */

export function PlayWatch({ text = "Eyes on the big screen!" }: { text?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <motion.div className="text-8xl" animate={{ x: [-12, 12, -12] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
        👀
      </motion.div>
      <Title>{text}</Title>
    </div>
  );
}

/* ---------------- Guess ---------------- */

export function PlayGuess({ view, act }: { view: View; act: Act }) {
  const r = view.round!;
  const me = view.me!;
  const byId = useById(view);
  const [pick, setPick] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  if (!me.isOdd) {
    const odd = r.oddId ? byId[r.oddId] : null;
    return (
      <div className="flex flex-1 flex-col items-center gap-4 text-center">
        {odd && <Avatar player={odd} size={80} wobble />}
        <Title>{odd?.name} is guessing… 🤞</Title>
        <Sub>If they pick the secret word, they escape!</Sub>
        <WordGrid words={r.words} highlight={me.secretIndex} size="md" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <motion.div className="text-center text-6xl" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.6, repeat: 2 }}>
        😱
      </motion.div>
      <Title>You&apos;ve been caught!</Title>
      <Sub>Guess the secret word to escape. You get one try!</Sub>
      <WordGrid words={r.words} size="md" onPick={setPick} selected={pick} />
      <button
        className="btn btn-pink py-4 text-xl"
        disabled={pick == null || sending}
        onClick={async () => {
          setSending(true);
          await act({ type: "guess", index: pick! });
          setSending(false);
        }}
      >
        {pick == null ? "Pick a word" : `Lock in “${r.words[pick]}”`}
      </button>
    </div>
  );
}

/* ---------------- Results ---------------- */

export function PlayResults({ view }: { view: View }) {
  const r = view.round!;
  const me = view.me!;
  const mine = view.players.find((p) => p.id === me.id);
  const delta = r.deltas?.[me.id] ?? 0;
  const wasOdd = r.oddId === me.id;
  const secret = r.secretIndex != null ? r.words[r.secretIndex] : "";

  const { emoji, line } = (() => {
    if (!me.inRound) return { emoji: "👋", line: "You'll join in next round!" };
    if (r.outcome === "cancelled") return { emoji: "🤷", line: "Round cancelled" };
    if (wasOdd) {
      if (r.outcome === "escaped") return { emoji: "😎", line: "You got away with it!" };
      if (r.outcome === "guessed") return { emoji: "🦊", line: "Caught… but you guessed it!" };
      return { emoji: "🙈", line: "Busted!" };
    }
    if (r.outcome === "caught") return { emoji: "🎉", line: "You caught them!" };
    if (r.outcome === "guessed") return { emoji: "😤", line: "They guessed the word!" };
    return { emoji: "🫣", line: "The Odd One fooled you!" };
  })();

  useEffect(() => {
    if (delta > 0) {
      burst();
      navigator.vibrate?.([50, 40, 50, 40, 120]);
    }
  }, [delta, r.number]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <motion.div className="text-8xl" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 12 }}>
        {emoji}
      </motion.div>
      <Title>{line}</Title>
      {me.inRound && r.outcome !== "cancelled" && (
        <motion.div
          className={`font-display text-6xl font-bold ${delta > 0 ? "text-mint" : "text-white/40"}`}
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring" }}
        >
          +{delta}
        </motion.div>
      )}
      <Sub>
        The word was <b className="text-pop">{secret}</b>
      </Sub>
      <div className="glass mt-2 rounded-2xl px-5 py-3 font-display text-xl">
        Your score: <b>{mine?.score ?? 0}</b>
      </div>
      <p className="shimmer mt-4 font-display">Waiting for the host…</p>
    </div>
  );
}

export function PlayFinal({ view }: { view: View }) {
  const me = view.players.find((p) => p.id === view.me!.id);
  const myScore = me?.score ?? 0;
  const rank = 1 + view.players.filter((p) => p.score > myScore).length; // ties share a place
  const tied = view.players.filter((p) => p.score === myScore).length > 1;
  const medal = rank === 1 ? "🏆" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "🎈";
  useEffect(() => {
    if (rank <= 3) burst();
  }, [rank]);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <motion.div className="text-8xl" initial={{ y: -100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 10 }}>
        {medal}
      </motion.div>
      <Title>{rank === 1 ? (tied ? "You tied for first!" : "You won!") : `You finished #${rank}${tied ? " (tied)" : ""}`}</Title>
      <Sub>
        {myScore} point{myScore === 1 ? "" : "s"}
      </Sub>
      <p className="shimmer mt-4 font-display">Waiting for the host…</p>
    </div>
  );
}
