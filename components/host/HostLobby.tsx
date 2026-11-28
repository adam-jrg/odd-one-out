"use client";
import { AnimatePresence, motion } from "motion/react";
import { MAX_PLAYERS, MIN_PLAYERS, type View } from "@/lib/game/types";
import { Avatar } from "@/components/Avatar";
import { QRJoin, useJoinUrl } from "@/components/QRJoin";

export function HostLobby({
  view,
  onStart,
  onKick,
  busy,
}: {
  view: View;
  onStart: () => void;
  onKick: (id: string) => void;
  busy: boolean;
}) {
  const join = useJoinUrl(view.code);
  const n = view.players.length;
  const need = Math.max(0, MIN_PLAYERS - n);
  const shortUrl = join?.base.replace(/^https?:\/\//, "");

  return (
    <div className="grid flex-1 items-center gap-10 lg:grid-cols-[auto_1fr]">
      {/* Join panel */}
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <p className="font-display text-xl text-muted">Join on your phone at</p>
          <p className="mt-1 font-display text-2xl font-semibold text-white">{shortUrl ?? "…"}</p>
        </div>
        <div className="flex gap-2" aria-label={`Room code ${view.code}`}>
          {view.code.split("").map((ch, i) => (
            <motion.div
              key={i}
              className="grid h-24 w-20 place-items-center rounded-2xl bg-white font-display text-6xl font-bold text-ink shadow-[0_10px_0_rgba(0,0,0,0.25)]"
              initial={{ y: -120, rotate: -25, opacity: 0 }}
              animate={{ y: 0, rotate: i % 2 ? 3 : -3, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 13, delay: 0.1 + i * 0.12 }}
              whileHover={{ rotate: 0, y: -6 }}
            >
              {ch}
            </motion.div>
          ))}
        </div>
        <QRJoin code={view.code} size={200} />
        <p className="text-sm text-muted">Scan to join instantly</p>
      </div>

      {/* Players */}
      <div className="flex min-h-[420px] flex-col">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-semibold">
            Players <span className="text-white/40">{n}/{MAX_PLAYERS}</span>
          </h2>
          {n === 0 && <p className="shimmer font-display text-xl">Waiting for players…</p>}
        </div>

        <div className="glass flex-1 rounded-3xl p-5">
          {n === 0 ? (
            <div className="grid h-full place-items-center text-center text-muted">
              <div>
                <motion.div
                  className="text-7xl"
                  animate={{ y: [0, -14, 0], rotate: [0, -6, 6, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                >
                  📱
                </motion.div>
                <p className="mt-4 font-display text-xl">Scan the QR code or type the code to join</p>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence>
                {view.players.map((p) => (
                  <motion.li
                    layout
                    key={p.id}
                    className="group relative flex flex-col items-center gap-2 rounded-2xl bg-white/5 px-3 py-4"
                    initial={{ scale: 0, opacity: 0, y: 40 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  >
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 2 + (p.name.length % 5) * 0.3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Avatar player={p} size={72} />
                    </motion.div>
                    <span className="max-w-full truncate font-display text-lg font-semibold">{p.name}</span>
                    <button
                      onClick={() => onKick(p.id)}
                      className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-xs text-white/70 opacity-0 transition group-hover:opacity-100 hover:bg-hot hover:text-white"
                      title={`Remove ${p.name}`}
                    >
                      ✕
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-muted">
            {need > 0 ? `Need ${need} more player${need > 1 ? "s" : ""} to start` : "Best with 4–8 players. Ready when you are!"}
          </p>
          <motion.button
            className="btn btn-primary px-10 py-4 text-2xl"
            disabled={need > 0 || busy}
            onClick={onStart}
            animate={need === 0 ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={need === 0 ? { duration: 1.6, repeat: Infinity } : undefined}
          >
            Start game ▶
          </motion.button>
        </div>
      </div>
    </div>
  );
}
