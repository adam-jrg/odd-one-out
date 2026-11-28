import type { NextRequest } from "next/server";
import { findPlayerByToken, viewFor } from "@/lib/game/engine";
import { err, handleError, normCode, ok } from "@/lib/server/api";
import { getStore } from "@/lib/server/store";

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  try {
    const code = normCode((await ctx.params).code);
    const token = req.nextUrl.searchParams.get("token") ?? "";
    const s = await getStore().load(code);
    if (!s) return err(404, "That room doesn't exist (or has expired)");
    if (token && token === s.hostToken) return ok({ view: viewFor(s, { kind: "host" }) });
    const p = token ? findPlayerByToken(s, token) : undefined;
    if (!p) return err(403, "You're no longer in this game");
    return ok({ view: viewFor(s, { kind: "player", id: p.id }) });
  } catch (e) {
    return handleError(e);
  }
}
