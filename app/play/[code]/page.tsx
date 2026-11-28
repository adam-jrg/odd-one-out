"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Background, type Mood } from "@/components/Background";
import { Avatar } from "@/components/Avatar";
import { JoinForm } from "@/components/play/JoinForm";
import {
  PlayClues,
  PlayFinal,
  PlayGuess,
  PlayLobby,
  PlayResults,
  PlayReveal,
  PlaySitOut,
  PlayVoting,
  PlayWatch,
} from "@/components/play/PlayPhases";
import { playerToken, profile } from "@/lib/client/storage";
import { useRoom } from "@/lib/client/useRoom";
import type { View } from "@/lib/game/types";

function moodFor(view: View | null): Mood {
  if (!view) return "party";
  if (view.phase === "voting" || view.phase === "voteReveal" || view.phase === "guess") return "tense";
  if (view.phase === "reveal" || view.phase === "clues") return view.me?.isOdd ? "sneaky" : "calm";
  if (view.phase === "results" || view.phase === "final") return "win";
  return "party";
}

export default function PlayPage() {
  const code = String(useParams<{ code: string }>().code).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    setToken(playerToken.get(code));
    setChecked(true);
  }, [code]);

  const { view, status, offline, act, accept } = useRoom(code, token);

  // If our saved token is no longer valid, forget it so we can join fresh.
  useEffect(() => {
    if (status === "kicked") playerToken.set(code, null);
  }, [status, code]);

  async function join(p: { name: string; avatar: string; color: string }) {
    setJoining(true);
    setJoinError(null);
    profile.set(p);
    try {
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      playerToken.set(code, data.token);
      setToken(data.token);
      accept(data.view);
    } catch (e) {
      setJoinError(e instanceof Error ? e.message : "Couldn't join");
    } finally {
      setJoining(false);
    }
  }

  if (!checked) return null;

  const me = view?.me ? view.players.find((p) => p.id === view.me!.id) : null;
  const needsJoin = !token || status === "noToken";

  let body: React.ReactNode;
  if (status === "gone") {
    body = (
      <Message emoji="🫥" title={`Room ${code} doesn't exist`} text="Check the code on the big screen, or the room may have expired.">
        <Link href="/" className="btn btn-primary">
          Try another code
        </Link>
      </Message>
    );
  } else if (status === "kicked" && token) {
    body = (
      <Message emoji="👋" title="You've left the game" text="You were removed from this room.">
        <button className="btn btn-primary" onClick={() => setToken(null)}>
          Rejoin
        </button>
      </Message>
    );
  } else if (needsJoin || status === "kicked") {
    body = <JoinForm code={code} onJoin={join} error={joinError} busy={joining} />;
  } else if (!view || !view.me) {
    body = (
      <div className="grid flex-1 place-items-center">
        <p className="shimmer font-display text-2xl">Connecting…</p>
      </div>
    );
  } else {
    const inRound = view.me.inRound;
    switch (view.phase) {
      case "lobby":
        body = <PlayLobby view={view} />;
        break;
      case "reveal":
        body = inRound ? <PlayReveal view={view} act={act} /> : <PlaySitOut />;
        break;
      case "clues":
        body = inRound ? <PlayClues view={view} act={act} /> : <PlaySitOut />;
        break;
      case "voting":
        body = inRound ? <PlayVoting view={view} act={act} /> : <PlaySitOut />;
        break;
      case "voteReveal":
        body = <PlayWatch />;
        break;
      case "guess":
        body = inRound ? <PlayGuess view={view} act={act} /> : <PlayWatch />;
        break;
      case "results":
        body = <PlayResults view={view} />;
        break;
      case "final":
        body = <PlayFinal view={view} />;
        break;
    }
  }

  const screenKey = view ? `${status}-${view.phase}-${view.round?.number ?? 0}` : status;

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-6 pt-4">
      <Background mood={moodFor(view)} />
      <header className="mb-4 flex h-11 items-center justify-between">
        <Link href="/" className="font-display text-lg font-bold">
          Odd One <span className="text-gradient">Out</span>
        </Link>
        {me ? (
          <div className="glass flex items-center gap-2 rounded-full py-1 pl-1 pr-3">
            <Avatar player={me} size={30} />
            <span className="max-w-24 truncate font-semibold">{me.name}</span>
            <motion.span key={me.score} className="font-display font-bold text-pop" initial={{ scale: 1.8 }} animate={{ scale: 1 }}>
              {me.score}
            </motion.span>
          </div>
        ) : (
          <span className="glass rounded-full px-3 py-1 font-display tracking-widest">{code}</span>
        )}
      </header>

      {offline && (
        <div className="mb-3 rounded-full bg-hot/20 px-4 py-1.5 text-center text-sm text-hot">Reconnecting…</div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={screenKey}
          className="flex flex-1 flex-col"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
        >
          {body}
        </motion.div>
      </AnimatePresence>

      {view?.me && view.phase === "lobby" && (
        <button
          className="mt-6 self-center text-sm text-white/40 underline-offset-4 hover:underline"
          onClick={async () => {
            await act({ type: "leave" });
            playerToken.set(code, null);
            setToken(null);
          }}
        >
          Leave room
        </button>
      )}
    </main>
  );
}

function Message({ emoji, title, text, children }: { emoji: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="text-7xl">{emoji}</div>
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      <p className="text-muted">{text}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}
