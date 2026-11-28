export type Phase =
  | "lobby"
  | "reveal" // everyone privately looks at their card
  | "clues" // players take turns typing one word
  | "voting" // everyone votes for who they think is the Odd One
  | "voteReveal" // host screen plays the dramatic vote reveal
  | "guess" // caught Odd One gets a last guess at the secret word
  | "results" // round outcome + scores
  | "final"; // game over podium

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;

export interface Player {
  id: string;
  token: string; // private, never sent to other clients
  name: string;
  avatar: string; // emoji
  color: string; // hex
  score: number;
  joinedAt: number;
}

export type Outcome = "escaped" | "guessed" | "caught" | "cancelled";

export interface Round {
  number: number;
  topicId: string;
  secretIndex: number; // 0..15
  oddId: string;
  players: string[]; // ids of players taking part this round
  order: string[]; // clue turn order
  turn: number; // index into order
  clues: Record<string, string | null>; // null = skipped
  ready: string[];
  votes: Record<string, string>; // voter -> target
  accusedId: string | null; // null on a tie
  guessIndex: number | null;
  outcome: Outcome | null;
  deltas: Record<string, number>;
}

export interface RoomState {
  code: string;
  hostToken: string;
  phase: Phase;
  players: Player[];
  round: Round | null;
  usedTopics: string[];
  version: number;
  createdAt: number;
}

export type HostAction =
  | { type: "start" }
  | { type: "advance" } // move past reveal / voteReveal, or force-finish a waiting phase
  | { type: "skip" } // skip the current clue-giver
  | { type: "kick"; playerId: string }
  | { type: "nextRound" }
  | { type: "endGame" }
  | { type: "playAgain" };

export type PlayerAction =
  | { type: "ready" }
  | { type: "clue"; word: string }
  | { type: "vote"; targetId: string }
  | { type: "guess"; index: number }
  | { type: "leave" };

export type Actor = { kind: "host" } | { kind: "player"; id: string };

/* ---------- What clients receive ---------- */

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: string;
  color: string;
  score: number;
  inRound: boolean;
}

export interface PublicRound {
  number: number;
  topicName: string;
  topicEmoji: string;
  words: string[];
  players: string[];
  order: string[];
  turn: number;
  clues: Record<string, string | null>;
  ready: string[];
  voted: string[]; // who has voted (targets hidden until voting ends)
  votes: Record<string, string> | null; // revealed after voting
  accusedId: string | null;
  // Revealed only once known to everyone:
  oddId: string | null; // from voteReveal onwards
  secretIndex: number | null; // at results
  guessIndex: number | null;
  outcome: Outcome | null;
  deltas: Record<string, number> | null;
}

export interface Me {
  id: string;
  isOdd: boolean;
  inRound: boolean;
  secretIndex: number | null; // only for non-Odd players in the round
  myVote: string | null;
}

export interface View {
  code: string;
  version: number;
  phase: Phase;
  players: PublicPlayer[];
  round: PublicRound | null;
  me: Me | null; // null for the host
}
