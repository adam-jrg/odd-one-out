"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Background } from "@/components/Background";
import { Logo } from "@/components/Logo";
import { hostToken } from "@/lib/client/storage";

const STEPS = [
  { emoji: "🤫", title: "Peek at the secret", text: "Everyone sees the secret word on their phone… except the Odd One." },
  { emoji: "💬", title: "Give a clue", text: "Take turns typing one word linked to it. Too obvious and the Odd One catches on!" },
  { emoji: "🕵️", title: "Vote", text: "Who's bluffing? Vote for the player you think doesn't know the word." },
  { emoji: "🎯", title: "Last chance", text: "If caught, the Odd One can still escape by guessing the secret word." },
];

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function host() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      hostToken.set(data.code, data.hostToken);
      router.push(`/host/${data.code}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't create a room");
      setCreating(false);
    }
  }

  function join(c = code) {
    if (c.length === 4) router.push(`/play/${c}`);
  }

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-5xl flex-col items-center px-4 pb-16 pt-14 sm:pt-20">
      <Background mood="party" />

      <motion.div
        className="mb-3 rounded-full px-4 py-1 text-sm font-semibold text-white/80 glass"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        A party game of bluffing & sneaky clues
      </motion.div>
      <Logo />
      <motion.p
        className="mt-5 max-w-md text-center text-lg text-muted"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        One of you doesn&apos;t know the secret word. Can you sniff them out before they blend in?
      </motion.p>

      <div className="mt-10 grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <motion.section
          className="glass flex flex-col rounded-3xl p-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 200, damping: 20 }}
        >
          <div className="text-4xl">📺</div>
          <h2 className="mt-2 font-display text-2xl font-semibold">Host a game</h2>
          <p className="mt-1 flex-1 text-muted">Open this on a laptop or TV everyone can see. Players join with their phones.</p>
          <button className="btn btn-primary mt-5 w-full" onClick={host} disabled={creating}>
            {creating ? "Creating room…" : "Create a room"}
          </button>
          {error && <p className="mt-3 text-sm text-hot">{error}</p>}
        </motion.section>

        <motion.section
          className="glass flex flex-col rounded-3xl p-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, type: "spring", stiffness: 200, damping: 20 }}
        >
          <div className="text-4xl">📱</div>
          <h2 className="mt-2 font-display text-2xl font-semibold">Join a game</h2>
          <p className="mt-1 text-muted">Type the 4-letter code on the big screen, or just scan its QR code.</p>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              join();
            }}
          >
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => {
                const c = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
                setCode(c);
                if (c.length === 4) join(c);
              }}
              placeholder="ABCD"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
              aria-label="Room code"
              className="min-w-0 flex-1 rounded-full border border-line bg-black/30 px-5 text-center font-display text-2xl font-semibold tracking-[0.4em] text-white placeholder:text-white/20 focus:border-pop focus:outline-none"
            />
            <button className="btn btn-pink" disabled={code.length !== 4}>
              Join
            </button>
          </form>
        </motion.section>
      </div>

      <section className="mt-16 w-full max-w-4xl">
        <h3 className="mb-5 text-center font-display text-xl font-semibold text-white/80">How to play</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              className="glass rounded-2xl p-5"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="text-3xl">{s.emoji}</div>
              <div className="mt-2 font-display text-lg font-semibold">
                <span className="text-pop">{i + 1}.</span> {s.title}
              </div>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          3–10 players · Odd One escapes: <b className="text-white">+2</b> · Caught but guesses the word:{" "}
          <b className="text-white">+1</b> · Caught for good: everyone else <b className="text-white">+1</b>
        </p>
      </section>
    </main>
  );
}
