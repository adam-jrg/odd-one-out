import { TOPICS, getTopic } from "./topics";
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  type Actor,
  type HostAction,
  type Me,
  type Outcome,
  type Player,
  type PlayerAction,
  type PublicRound,
  type RoomState,
  type Round,
  type View,
} from "./types";

export class GameError extends Error {}

export type Rng = () => number;

const fail = (msg: string): never => {
  throw new GameError(msg);
};

function pick<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const clone = <T>(x: T): T => structuredClone(x);

/* ---------------- Room + players ---------------- */

export function createRoom(code: string, hostToken: string, now: number): RoomState {
  return {
    code,
    hostToken,
    phase: "lobby",
    players: [],
    round: null,
    usedTopics: [],
    version: 1,
    createdAt: now,
  };
}

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 16);
}

export function addPlayer(
  prev: RoomState,
  p: Omit<Player, "score" | "joinedAt">,
  now: number,
): RoomState {
  const s = clone(prev);
  const name = cleanName(p.name);
  if (!name) fail("Please enter a name");
  if (s.players.length >= MAX_PLAYERS) fail(`This room is full (max ${MAX_PLAYERS})`);
  if (s.players.some((x) => x.name.toLowerCase() === name.toLowerCase()))
    fail("Someone already has that name");
  if (s.phase === "final") fail("This game has finished");
  s.players.push({ ...p, name, score: 0, joinedAt: now });
  s.version++;
  return s;
}

/* ---------------- Round lifecycle ---------------- */

function startRound(s: RoomState, rng: Rng) {
  if (s.players.length < MIN_PLAYERS) fail(`Need at least ${MIN_PLAYERS} players`);
  let pool = TOPICS.filter((t) => !s.usedTopics.includes(t.id));
  if (pool.length === 0) {
    s.usedTopics = [];
    pool = TOPICS;
  }
  const topic = pick(pool, rng);
  s.usedTopics.push(topic.id);
  const ids = s.players.map((p) => p.id);
  const round: Round = {
    number: (s.round?.number ?? 0) + 1,
    topicId: topic.id,
    secretIndex: Math.floor(rng() * topic.words.length),
    oddId: pick(ids, rng),
    players: ids,
    order: shuffle(ids, rng),
    turn: 0,
    clues: {},
    ready: [],
    votes: {},
    accusedId: null,
    guessIndex: null,
    outcome: null,
    deltas: {},
  };
  s.round = round;
  s.phase = "reveal";
}

function checkRevealDone(s: RoomState) {
  const r = s.round!;
  if (s.phase === "reveal" && r.players.every((id) => r.ready.includes(id))) s.phase = "clues";
}

function checkCluesDone(s: RoomState) {
  const r = s.round!;
  if (s.phase === "clues" && r.turn >= r.order.length) s.phase = "voting";
}

function finishVoting(s: RoomState) {
  const r = s.round!;
  const tally: Record<string, number> = {};
  for (const [voter, target] of Object.entries(r.votes)) {
    if (r.players.includes(voter) && r.players.includes(target)) tally[target] = (tally[target] ?? 0) + 1;
  }
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((id) => tally[id] === max);
  r.accusedId = max > 0 && top.length === 1 ? top[0] : null;
  s.phase = "voteReveal";
}

function checkVotingDone(s: RoomState) {
  const r = s.round!;
  if (s.phase === "voting" && r.players.every((id) => r.votes[id])) finishVoting(s);
}

export const POINTS = { escaped: 2, guessed: 1, caught: 1 } as const;

function resolve(s: RoomState, outcome: Outcome) {
  const r = s.round!;
  r.outcome = outcome;
  r.deltas = {};
  if (outcome === "escaped") r.deltas[r.oddId] = POINTS.escaped;
  if (outcome === "guessed") r.deltas[r.oddId] = POINTS.guessed;
  if (outcome === "caught") for (const id of r.players) if (id !== r.oddId) r.deltas[id] = POINTS.caught;
  for (const p of s.players) p.score += r.deltas[p.id] ?? 0;
  s.phase = "results";
}

function afterVoteReveal(s: RoomState) {
  const r = s.round!;
  if (r.accusedId && r.accusedId === r.oddId) s.phase = "guess";
  else resolve(s, "escaped");
}

const IN_ROUND_PHASES = ["reveal", "clues", "voting", "voteReveal", "guess"];

function removePlayer(s: RoomState, playerId: string) {
  if (!s.players.some((p) => p.id === playerId)) fail("Player not found");
  s.players = s.players.filter((p) => p.id !== playerId);
  const r = s.round;
  if (!r || !r.players.includes(playerId)) return;

  if (IN_ROUND_PHASES.includes(s.phase) && r.oddId === playerId) {
    r.players = r.players.filter((id) => id !== playerId);
    r.outcome = "cancelled";
    r.deltas = {};
    s.phase = "results";
    return;
  }
  r.players = r.players.filter((id) => id !== playerId);
  r.ready = r.ready.filter((id) => id !== playerId);
  const idx = r.order.indexOf(playerId);
  if (idx !== -1) {
    r.order.splice(idx, 1);
    if (idx < r.turn) r.turn--;
  }
  delete r.votes[playerId];
  for (const [voter, target] of Object.entries(r.votes)) if (target === playerId) delete r.votes[voter];

  checkRevealDone(s);
  checkCluesDone(s);
  checkVotingDone(s);
}

/* ---------------- Clue validation ---------------- */

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

export function cleanClue(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 24);
}

/* ---------------- Actions ---------------- */

export function applyAction(
  prev: RoomState,
  actor: Actor,
  action: HostAction | PlayerAction,
  rng: Rng = Math.random,
): RoomState {
  const s = clone(prev);
  const r = s.round;

  if (actor.kind === "host") {
    const a = action as HostAction;
    switch (a.type) {
      case "start":
        if (s.phase !== "lobby") fail("Game already started");
        startRound(s, rng);
        break;
      case "nextRound":
        if (s.phase !== "results") fail("Finish the round first");
        startRound(s, rng);
        break;
      case "endGame":
        if (s.phase !== "results") fail("Finish the round first");
        s.phase = "final";
        break;
      case "playAgain":
        if (s.phase !== "final" && s.phase !== "results") fail("Game still in progress");
        for (const p of s.players) p.score = 0;
        s.round = null;
        s.phase = "lobby";
        break;
      case "kick":
        removePlayer(s, a.playerId);
        break;
      case "skip":
        if (s.phase !== "clues" || !r) fail("Nothing to skip");
        r!.clues[r!.order[r!.turn]] = null;
        r!.turn++;
        checkCluesDone(s);
        break;
      case "advance":
        if (!r) fail("No round in progress");
        if (s.phase === "reveal") s.phase = "clues";
        else if (s.phase === "clues") {
          r!.clues[r!.order[r!.turn]] = null;
          r!.turn++;
          checkCluesDone(s);
        } else if (s.phase === "voting") finishVoting(s);
        else if (s.phase === "voteReveal") afterVoteReveal(s);
        else if (s.phase === "guess") {
          r!.guessIndex = null;
          resolve(s, "caught");
        } else fail("Nothing to advance");
        break;
      default:
        fail("Unknown action");
    }
  } else {
    const a = action as PlayerAction;
    const me = actor.id;
    if (!s.players.some((p) => p.id === me)) fail("You're not in this game");
    if (a.type === "leave") {
      removePlayer(s, me);
    } else {
      if (!r || !r.players.includes(me)) fail("You're not in this round");
      switch (a.type) {
        case "ready":
          if (s.phase !== "reveal") fail("Not now");
          if (!r!.ready.includes(me)) r!.ready.push(me);
          checkRevealDone(s);
          break;
        case "clue": {
          if (s.phase !== "clues") fail("Not time for clues");
          if (r!.order[r!.turn] !== me) fail("It's not your turn");
          const word = cleanClue(a.word ?? "");
          if (!word) fail("Type a word first");
          if (word.split(" ").length > 2) fail("Keep it to one word!");
          const secret = getTopic(r!.topicId).words[r!.secretIndex];
          // Only reject for players who know the word: telling the Odd One would leak it.
          if (me !== r!.oddId && norm(word) === norm(secret)) fail("You can't say the secret word!");
          r!.clues[me] = word;
          r!.turn++;
          checkCluesDone(s);
          break;
        }
        case "vote":
          if (s.phase !== "voting") fail("Voting isn't open");
          if (a.targetId === me) fail("You can't vote for yourself");
          if (!r!.players.includes(a.targetId)) fail("That player isn't in this round");
          r!.votes[me] = a.targetId;
          checkVotingDone(s);
          break;
        case "guess": {
          if (s.phase !== "guess") fail("Not time to guess");
          if (me !== r!.oddId) fail("Only the Odd One guesses");
          const words = getTopic(r!.topicId).words;
          if (!Number.isInteger(a.index) || a.index < 0 || a.index >= words.length) fail("Pick a word");
          r!.guessIndex = a.index;
          resolve(s, a.index === r!.secretIndex ? "guessed" : "caught");
          break;
        }
        default:
          fail("Unknown action");
      }
    }
  }

  s.version = prev.version + 1;
  return s;
}

/* ---------------- Filtered views ---------------- */

const REVEAL_ODD = ["voteReveal", "guess", "results", "final"];
const REVEAL_SECRET = ["results", "final"];

export function viewFor(s: RoomState, actor: Actor): View {
  const r = s.round;
  const inRound = (id: string) => !!r && r.players.includes(id) && s.phase !== "lobby";

  let round: PublicRound | null = null;
  if (r && s.phase !== "lobby") {
    const topic = getTopic(r.topicId);
    const votesOpen = s.phase === "voting" || s.phase === "reveal" || s.phase === "clues";
    round = {
      number: r.number,
      topicName: topic.name,
      topicEmoji: topic.emoji,
      words: topic.words,
      players: r.players,
      order: r.order,
      turn: r.turn,
      clues: r.clues,
      ready: r.ready,
      voted: Object.keys(r.votes),
      votes: votesOpen ? null : r.votes,
      accusedId: votesOpen ? null : r.accusedId,
      oddId: REVEAL_ODD.includes(s.phase) ? r.oddId : null,
      secretIndex: REVEAL_SECRET.includes(s.phase) ? r.secretIndex : null,
      guessIndex: REVEAL_SECRET.includes(s.phase) ? r.guessIndex : null,
      outcome: r.outcome,
      deltas: REVEAL_SECRET.includes(s.phase) ? r.deltas : null,
    };
  }

  let me: Me | null = null;
  if (actor.kind === "player") {
    const playing = inRound(actor.id);
    const isOdd = playing && r!.oddId === actor.id;
    me = {
      id: actor.id,
      inRound: playing,
      isOdd,
      secretIndex: playing && !isOdd ? r!.secretIndex : REVEAL_SECRET.includes(s.phase) ? r!.secretIndex : null,
      myVote: playing ? (r!.votes[actor.id] ?? null) : null,
    };
  }

  return {
    code: s.code,
    version: s.version,
    phase: s.phase,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      score: p.score,
      inRound: inRound(p.id),
    })),
    round,
    me,
  };
}

export function findPlayerByToken(s: RoomState, token: string): Player | undefined {
  return s.players.find((p) => p.token === token);
}
