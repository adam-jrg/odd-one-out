import { addPlayer, findPlayerByToken, viewFor } from "@/lib/game/engine";
import { AVATARS, COLORS } from "@/lib/game/cosmetics";
import { handleError, newId, newToken, normCode, ok, readJson } from "@/lib/server/api";
import { mutateRoom } from "@/lib/server/store";

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  try {
    const code = normCode((await ctx.params).code);
    const body = await readJson(req);
    const existingToken = typeof body.token === "string" ? body.token : "";
    const name = typeof body.name === "string" ? body.name : "";
    const avatar = AVATARS.includes(body.avatar as string) ? (body.avatar as string) : AVATARS[0];
    const color = COLORS.includes(body.color as string) ? (body.color as string) : COLORS[0];

    const { state, result } = await mutateRoom(code, (s) => {
      const existing = existingToken ? findPlayerByToken(s, existingToken) : undefined;
      if (existing) return { state: s, result: existing };
      const player = { id: newId(), token: newToken(), name, avatar, color };
      const next = addPlayer(s, player, Date.now());
      return { state: next, result: next.players.find((p) => p.id === player.id)! };
    });
    return ok({ token: result.token, view: viewFor(state, { kind: "player", id: result.id }) });
  } catch (e) {
    return handleError(e);
  }
}
