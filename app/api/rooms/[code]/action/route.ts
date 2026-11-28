import { applyAction, findPlayerByToken, viewFor } from "@/lib/game/engine";
import type { Actor, HostAction, PlayerAction } from "@/lib/game/types";
import { err, handleError, normCode, ok, readJson, secureRng } from "@/lib/server/api";
import { mutateRoom } from "@/lib/server/store";

class Forbidden extends Error {}

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  try {
    const code = normCode((await ctx.params).code);
    const body = await readJson(req);
    const token = typeof body.token === "string" ? body.token : "";
    const action = body.action as HostAction | PlayerAction | undefined;
    if (!action || typeof action.type !== "string") return err(400, "Missing action");

    let actor: Actor | null = null;
    const { state } = await mutateRoom(code, (s) => {
      if (token && token === s.hostToken) actor = { kind: "host" };
      else {
        const p = findPlayerByToken(s, token);
        if (!p) throw new Forbidden();
        actor = { kind: "player", id: p.id };
      }
      return { state: applyAction(s, actor, action, secureRng), result: null };
    });
    const a = actor as Actor | null;
    if (!a || (a.kind === "player" && !state.players.some((p) => p.id === a.id))) {
      return ok({ left: true });
    }
    return ok({ view: viewFor(state, a) });
  } catch (e) {
    if (e instanceof Forbidden) return err(403, "You're no longer in this game");
    return handleError(e);
  }
}
