# Odd One Out

A party game for 3–10 players.

- A laptop or TV acts as the **host screen**.
- Everyone joins on their phone by scanning a QR code or typing a 4-letter code.
- Each round, everyone except the **Odd One** sees the secret word.
- Players take turns typing a one-word clue, then vote on who's bluffing.

## Scoring

| What happens | Points |
|---|---|
| Odd One isn't the single most-voted player (ties count) | Odd One **+2** |
| Odd One is caught but guesses the secret word | Odd One **+1** |
| Odd One is caught and guesses wrong | Everyone else **+1** |

## Run it locally

```bash
npm install
npm run dev
```

1. Open http://localhost:3000 on your computer and click **Create a room**.
2. Phones on the same Wi-Fi can scan the QR code, which uses your computer's network IP in dev mode.
3. No database is needed locally: rooms are kept in memory.

```bash
npm test          # game-engine tests
npm run build     # production build
```

## Deploy to Vercel

1. Sign in and create the project. Both commands are run from this folder:
   ```bash
   npx vercel login
   npx vercel
   ```
   Accept the defaults. Vercel detects that this is a Next.js app.
2. In the Vercel dashboard, open the project → **Storage** → **Create Database** → **Upstash for Redis** (free plan) → connect it to the project.
   This adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` environment variables automatically.
3. Deploy to production:
   ```bash
   npx vercel --prod
   ```
4. Open the `https://<your-project>.vercel.app` link on the host computer and click **Create a room**.

This project is connected to GitHub, so every push to `main` deploys to production automatically. Pushes to other branches get their own preview URLs.

## How it works

- **Server-authoritative:** Every action is a POST to `/api/rooms/[code]/action`. The pure game engine in `lib/game/engine.ts` validates it.
- **Private views:** Each screen fetches its own filtered view, so the secret word and the Odd One's identity are never sent to a device that shouldn't see them.
- **Live sync:** Screens poll the tiny `/api/rooms/[code]/v` endpoint about once a second.
  - Vercel's CDN caches that endpoint for 1 second, so a full room costs roughly one Redis read per second.
  - A screen only downloads its view when the version number changes.
- **Storage:** Rooms are stored as a single Redis key that expires after 12 hours.
