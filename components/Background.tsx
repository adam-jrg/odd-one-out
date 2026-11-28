"use client";
import { useEffect } from "react";

export type Mood = "party" | "calm" | "tense" | "win" | "sneaky";

const MOODS: Record<Mood, [string, string, string]> = {
  party: ["#6d3bff", "#ff3d8b", "#00c2ff"],
  calm: ["#3b4bff", "#7a3bff", "#00b3a4"],
  tense: ["#c0144f", "#6d1bff", "#ff7a00"],
  win: ["#00b86b", "#ffb300", "#00c2ff"],
  sneaky: ["#5a0fb0", "#16a34a", "#1e1b4b"],
};

export function Background({ mood = "party" }: { mood?: Mood }) {
  useEffect(() => {
    const [a, b, c] = MOODS[mood];
    const r = document.documentElement.style;
    r.setProperty("--blob-a", a);
    r.setProperty("--blob-b", b);
    r.setProperty("--blob-c", c);
  }, [mood]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <div className="grain" />
    </div>
  );
}
