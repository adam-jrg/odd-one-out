import { describe, expect, it } from "vitest";
import { addPlayer, applyAction, createRoom, GameError, viewFor } from "./engine";
import { getTopic } from "./topics";
import type { RoomState } from "./types";

const host = { kind: "host" } as const;
const P = (id: string) => ({ kind: "player", id }) as const;

function seeded(seed = 42) {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
}

function lobby(n = 4): RoomState {
  let s = createRoom("ABCD", "host-token", 0);
  for (let i = 0; i < n; i++) {
    s = addPlayer(s, { id: `p${i}`, token: `t${i}`, name: `Player ${i}`, avatar: "🦊", color: "#f00" }, i);
  }
  return s;
}

function started(n = 4, seed = 7) {
  return applyAction(lobby(n), host, { type: "start" }, seeded(seed));
}

function throughReveal(s: RoomState) {
  for (const id of s.round!.players) s = applyAction(s, P(id), { type: "ready" });
  return s;
}

function throughClues(s: RoomState) {
  for (const id of [...s.round!.order]) {
    s = applyAction(s, P(id), { type: "clue", word: id === s.round!.oddId ? "Hmm" : `clue-${id}` });
  }
  return s;
}

function voteAll(s: RoomState, targetFor: (voter: string) => string) {
  for (const id of s.round!.players) s = applyAction(s, P(id), { type: "vote", targetId: targetFor(id) });
  return s;
}

describe("lobby", () => {
  it("rejects duplicate names and needs 3 players to start", () => {
    const s = lobby(2);
    expect(() =>
      addPlayer(s, { id: "x", token: "x", name: "player 0", avatar: "🦊", color: "#f00" }, 0),
    ).toThrow(GameError);
    expect(() => applyAction(s, host, { type: "start" })).toThrow(/at least 3/);
  });

  it("starts a round with everyone in it", () => {
    const s = started();
    expect(s.phase).toBe("reveal");
    expect(s.round!.players).toHaveLength(4);
    expect(s.round!.order).toHaveLength(4);
    expect(s.round!.players).toContain(s.round!.oddId);
  });
});

describe("full round", () => {
  it("moves reveal -> clues -> voting -> voteReveal", () => {
    let s = started();
    s = throughReveal(s);
    expect(s.phase).toBe("clues");
    s = throughClues(s);
    expect(s.phase).toBe("voting");
    const odd = s.round!.oddId;
    const other = s.round!.players.find((id) => id !== odd)!;
    s = voteAll(s, (v) => (v === odd ? other : odd));
    expect(s.phase).toBe("voteReveal");
    expect(s.round!.accusedId).toBe(odd);
  });

  it("enforces turn order", () => {
    let s = throughReveal(started());
    const second = s.round!.order[1];
    expect(() => applyAction(s, P(second), { type: "clue", word: "x" })).toThrow(/not your turn/);
  });

  it("blocks normal players from saying the secret word but not the Odd One", () => {
    let s = throughReveal(started());
    const r = s.round!;
    const secret = getTopic(r.topicId).words[r.secretIndex];
    const first = r.order[0];
    if (first === r.oddId) {
      s = applyAction(s, P(first), { type: "clue", word: secret });
      expect(s.round!.clues[first]).toBe(secret);
    } else {
      expect(() => applyAction(s, P(first), { type: "clue", word: secret.toUpperCase() })).toThrow(/secret/);
    }
  });

  it("caught + wrong guess gives everyone else a point", () => {
    let s = throughClues(throughReveal(started()));
    const odd = s.round!.oddId;
    const other = s.round!.players.find((id) => id !== odd)!;
    s = voteAll(s, (v) => (v === odd ? other : odd));
    s = applyAction(s, host, { type: "advance" });
    expect(s.phase).toBe("guess");
    const wrong = (s.round!.secretIndex + 1) % 16;
    s = applyAction(s, P(odd), { type: "guess", index: wrong });
    expect(s.phase).toBe("results");
    expect(s.round!.outcome).toBe("caught");
    for (const p of s.players) expect(p.score).toBe(p.id === odd ? 0 : 1);
  });

  it("caught + correct guess gives the Odd One 1 point", () => {
    let s = throughClues(throughReveal(started()));
    const odd = s.round!.oddId;
    const other = s.round!.players.find((id) => id !== odd)!;
    s = voteAll(s, (v) => (v === odd ? other : odd));
    s = applyAction(s, host, { type: "advance" });
    s = applyAction(s, P(odd), { type: "guess", index: s.round!.secretIndex });
    expect(s.round!.outcome).toBe("guessed");
    expect(s.players.find((p) => p.id === odd)!.score).toBe(1);
  });

  it("wrong accusation lets the Odd One escape with 2 points", () => {
    let s = throughClues(throughReveal(started()));
    const odd = s.round!.oddId;
    const innocent = s.round!.players.find((id) => id !== odd)!;
    const backup = s.round!.players.find((id) => id !== odd && id !== innocent)!;
    s = voteAll(s, (v) => (v === innocent ? backup : innocent));
    expect(s.round!.accusedId).toBe(innocent);
    s = applyAction(s, host, { type: "advance" });
    expect(s.phase).toBe("results");
    expect(s.round!.outcome).toBe("escaped");
    expect(s.players.find((p) => p.id === odd)!.score).toBe(2);
  });

  it("a tied vote means the Odd One escapes", () => {
    let s = throughClues(throughReveal(started(4)));
    const [a, b, c, d] = s.round!.players;
    const plan: Record<string, string> = { [a]: b, [b]: a, [c]: a, [d]: b };
    s = voteAll(s, (v) => plan[v]);
    expect(s.round!.accusedId).toBeNull();
    s = applyAction(s, host, { type: "advance" });
    expect(s.round!.outcome).toBe("escaped");
  });

  it("can't vote for yourself", () => {
    let s = throughClues(throughReveal(started()));
    const me = s.round!.players[0];
    expect(() => applyAction(s, P(me), { type: "vote", targetId: me })).toThrow(/yourself/);
  });

  it("next round picks a different topic and keeps scores", () => {
    let s = throughClues(throughReveal(started()));
    const odd = s.round!.oddId;
    const other = s.round!.players.find((id) => id !== odd)!;
    s = voteAll(s, (v) => (v === odd ? other : odd));
    s = applyAction(s, host, { type: "advance" });
    s = applyAction(s, P(odd), { type: "guess", index: (s.round!.secretIndex + 1) % 16 });
    const firstTopic = s.round!.topicId;
    s = applyAction(s, host, { type: "nextRound" }, seeded(99));
    expect(s.phase).toBe("reveal");
    expect(s.round!.number).toBe(2);
    expect(s.round!.topicId).not.toBe(firstTopic);
    expect(s.players.reduce((n, p) => n + p.score, 0)).toBe(3);
  });
});

describe("host controls", () => {
  it("skip moves past a stuck clue-giver", () => {
    let s = throughReveal(started());
    const first = s.round!.order[0];
    s = applyAction(s, host, { type: "skip" });
    expect(s.round!.clues[first]).toBeNull();
    expect(s.round!.turn).toBe(1);
  });

  it("kicking the Odd One cancels the round", () => {
    let s = throughReveal(started());
    s = applyAction(s, host, { type: "kick", playerId: s.round!.oddId });
    expect(s.phase).toBe("results");
    expect(s.round!.outcome).toBe("cancelled");
  });

  it("kicking someone whose turn it is keeps the order sane", () => {
    let s = throughReveal(started(5));
    const order = s.round!.order;
    const victim = order.find((id) => id !== s.round!.oddId)!;
    // play clues up to the victim
    for (const id of order) {
      if (id === victim) break;
      s = applyAction(s, P(id), { type: "clue", word: `w${id}` });
    }
    s = applyAction(s, host, { type: "kick", playerId: victim });
    expect(s.round!.order).not.toContain(victim);
    expect(s.round!.order[s.round!.turn]).not.toBe(victim);
  });

  it("players who join mid-round sit out until the next round", () => {
    let s = started();
    s = addPlayer(s, { id: "late", token: "tl", name: "Late", avatar: "🐢", color: "#0f0" }, 99);
    const v = viewFor(s, P("late"));
    expect(v.me!.inRound).toBe(false);
    expect(v.me!.secretIndex).toBeNull();
  });
});

describe("no secrets leak", () => {
  it("the Odd One and the host never see the secret mid-round", () => {
    let s = started();
    const odd = s.round!.oddId;
    for (const phase of ["reveal", "clues", "voting"] as const) {
      expect(s.phase).toBe(phase);
      const oddView = viewFor(s, P(odd));
      const hostView = viewFor(s, host);
      expect(oddView.me!.secretIndex).toBeNull();
      expect(oddView.me!.isOdd).toBe(true);
      expect(oddView.round!.secretIndex).toBeNull();
      expect(oddView.round!.oddId).toBeNull();
      expect(hostView.round!.secretIndex).toBeNull();
      expect(hostView.round!.oddId).toBeNull();
      expect(hostView.round!.votes).toBeNull();
      expect(JSON.stringify(oddView)).not.toContain("token");
      const normal = s.round!.players.find((id) => id !== odd)!;
      const nv = viewFor(s, P(normal));
      expect(nv.me!.secretIndex).toBe(s.round!.secretIndex);
      expect(nv.me!.isOdd).toBe(false);
      expect(nv.round!.oddId).toBeNull();
      if (phase === "reveal") s = throughReveal(s);
      else if (phase === "clues") s = throughClues(s);
    }
  });

  it("the secret is revealed to everyone at results", () => {
    let s = throughClues(throughReveal(started()));
    const odd = s.round!.oddId;
    const other = s.round!.players.find((id) => id !== odd)!;
    s = voteAll(s, (v) => (v === odd ? other : odd));
    s = applyAction(s, host, { type: "advance" });
    expect(viewFor(s, host).round!.secretIndex).toBeNull(); // still hidden during the guess
    s = applyAction(s, P(odd), { type: "guess", index: 0 });
    expect(viewFor(s, host).round!.secretIndex).toBe(s.round!.secretIndex);
    expect(viewFor(s, P(odd)).me!.secretIndex).toBe(s.round!.secretIndex);
  });
});

describe("topics", () => {
  it("every topic has 16 unique words", async () => {
    const { TOPICS } = await import("./topics");
    for (const t of TOPICS) {
      expect(t.words, t.id).toHaveLength(16);
      expect(new Set(t.words.map((w) => w.toLowerCase())).size, t.id).toBe(16);
    }
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
  });
});
