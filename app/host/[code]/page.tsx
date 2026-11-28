"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Background, type Mood } from "@/components/Background";
import { Logo } from "@/components/Logo";
import { HostLobby } from "@/components/host/HostLobby";
import { HostGuess, HostRound } from "@/components/host/HostRound";
import { VoteReveal } from "@/components/host/VoteReveal";
import { HostFinal, HostResults } from "@/components/host/HostResults";
import { hostToken } from "@/lib/client/storage";
import { getMuted, setMuted, sfx, unlockAudio } from "@/lib/client/sfx";
import { useRoom } from "@/lib/client/useRoom";
import type { HostAction, View } from "@/lib/game/types";

function moodFor(view: View | null): Mood {
  if (!view) return "party";
  switch (view.phase) {
    case "reveal":
    case "clues":
      return "calm";
    case "voting":
    case "voteReveal":
    case "guess":
      return "tense";
    case "results":
      return view.round?.outcome === "caught" ? "win" : "sneaky";
    case "final":
      return "win";
    default:
      return "party";
  }
}

/** Plays little sounds when things happen in the room. */
function useHostSounds(view: View | null) {
  const prev = useRef<View | null>(null);
  useEffect(() => {
    const p = prev.current;
    prev.current = view;
    if (!view || !p) return;
    if (view.players.length > p.players.length) sfx.join();
    if (view.phase !== p.phase) {
      if (view.phase === "reveal") sfx.start();
      else if (view.phase === "clues" || view.phase === "voting") sfx.whoosh();
    }
    const r = view.round;
    const pr = p.round;
    if (r && pr && r.number === pr.number) {
      if (Object.keys(r.clues).length > Object.keys(pr.clues).length) sfx.clue();
      if (r.voted.length > pr.voted.length || r.ready.length > pr.ready.length) sfx.pop();
    }
  }, [view]);
}

export default function HostPage() {
  const code = String(useParams<{ code: string }>().code).toUpperCase();
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mute, setMute] = useState(false);

  useEffect(() => {
    setToken(hostToken.get(code));
    setChecked(true);
    setMute(getMuted());
  }, [code]);

  const { view, status, offline, act } = useRoom(code, token);
  useHostSounds(view);

  async function send(action: HostAction) {
    unlockAudio();
    setBusy(true);
    setError(null);
    const e = await act(action);
    setBusy(false);
    if (e && !/Nothing to advance/.test(e)) setError(e);
  }

  if (!checked) return null;

  if (status === "noToken" || status === "kicked" || status === "gone") {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <Background mood="sneaky" />
        <div className="glass max-w-md rounded-3xl p-8">
          <div className="text-6xl">{status === "gone" ? "🫥" : "🔒"}</div>
          <h1 className="mt-4 font-display text-3xl font-bold">
            {status === "gone" ? "This room has expired" : "This isn't the host screen"}
          </h1>
          <p className="mt-2 text-muted">
            {status === "gone"
              ? "Rooms close after 12 hours. Start a fresh one!"
              : `Room ${code} is being hosted on another device. Want to join as a player?`}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {status !== "gone" && (
              <Link href={`/play/${code}`} className="btn btn-pink">
                Join as player
              </Link>
            )}
            <Link href="/" className="btn btn-ghost">
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-dvh flex-col px-6 py-5 lg:px-10" onClick={unlockAudio}>
      <Background mood={moodFor(view)} />

      <header className="mb-6 flex items-center justify-between gap-4">
        <Link href="/" className="opacity-90 hover:opacity-100">
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-3">
          {offline && <span className="rounded-full bg-hot/20 px-3 py-1 text-sm text-hot">Reconnecting…</span>}
          {view && view.phase !== "lobby" && (
            <span className="glass rounded-full px-4 py-1.5 font-display text-lg">
              Join: <b className="tracking-widest text-pop">{code}</b>
            </span>
          )}
          <button
            className="glass grid h-10 w-10 place-items-center rounded-full text-lg"
            onClick={() => {
              setMuted(!mute);
              setMute(!mute);
            }}
            title={mute ? "Unmute" : "Mute"}
          >
            {mute ? "🔇" : "🔊"}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {error && (
          <motion.div
            className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-full bg-hot px-5 py-2 font-semibold"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            onAnimationComplete={() => setTimeout(() => setError(null), 3000)}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {!view ? (
        <div className="grid flex-1 place-items-center">
          <p className="shimmer font-display text-3xl">Setting up the room…</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={view.phase === "reveal" || view.phase === "clues" || view.phase === "voting" ? `round-${view.round?.number}` : `${view.phase}-${view.round?.number}`}
            className="flex flex-1 flex-col"
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.45 }}
          >
            {view.phase === "lobby" && (
              <HostLobby
                view={view}
                busy={busy}
                onStart={() => send({ type: "start" })}
                onKick={(id) => send({ type: "kick", playerId: id })}
              />
            )}
            {(view.phase === "reveal" || view.phase === "clues" || view.phase === "voting") && (
              <HostRound view={view} busy={busy} onAdvance={() => send({ type: "advance" })} />
            )}
            {view.phase === "voteReveal" && (
              <VoteReveal view={view} busy={busy} onContinue={() => send({ type: "advance" })} />
            )}
            {view.phase === "guess" && <HostGuess view={view} busy={busy} onAdvance={() => send({ type: "advance" })} />}
            {view.phase === "results" && (
              <HostResults
                view={view}
                busy={busy}
                onNext={() => send({ type: "nextRound" })}
                onEnd={() => send({ type: "endGame" })}
              />
            )}
            {view.phase === "final" && <HostFinal view={view} busy={busy} onPlayAgain={() => send({ type: "playAgain" })} />}
          </motion.div>
        </AnimatePresence>
      )}

      {view && view.phase !== "lobby" && <PlayerManager view={view} onKick={(id) => send({ type: "kick", playerId: id })} />}
    </main>
  );
}

function PlayerManager({ view, onKick }: { view: View; onKick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-4 left-4 z-40">
      <button className="glass rounded-full px-4 py-2 text-sm text-white/70 hover:text-white" onClick={() => setOpen(!open)}>
        👥 Players
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            className="glass absolute bottom-12 left-0 w-64 rounded-2xl p-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {view.players.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-white/5">
                <span className="truncate">
                  {p.avatar} {p.name}
                  {!p.inRound && <span className="ml-1 text-xs text-muted">(next round)</span>}
                </span>
                <button
                  className="rounded-full px-2 text-xs text-hot hover:bg-hot hover:text-white"
                  onClick={() => {
                    if (confirm(`Remove ${p.name} from the game?`)) onKick(p.id);
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
