# Flight to Egypt

A biblical Christmas browser game based on Matthew 2: five escape rooms (three are chosen at random each game), scripture trivia, a three-lane chase from Herod's soldiers, and a first-person camel-feeding stage.

## Run locally

Needs a current Node.js LTS release.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build     # output goes to dist/
npm run preview
```

## Deploy to Vercel

Import this repository at https://vercel.com/new. Vercel detects Vite (build command `npm run build`, output directory `dist`).

## Edit

- Game logic and trivia questions (the `Q` list): `src/main.js`
- Menu styling: `src/style.css`

## Caching

Each build adds a new random `?v=` key to the script and stylesheet URLs (`vite.config.js`), and `vercel.json` tells browsers to check for a new page on every visit.

## Leaderboard

The game asks for a name and records your total time (first room to the border). Each name keeps its best time and the top 10 are shown on the title and end screens.

Shared storage on Vercel (so every player sees the same board):

1. In the Vercel dashboard open your project, then **Storage** and add **Upstash Redis** (Marketplace). Connect it to the project; this adds the `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` environment variables.
2. Redeploy. The function in `api/scores.js` serves `GET /api/scores` and `POST /api/scores`.

Without storage (for example `npm run dev`) the board falls back to this browser only. Times are submitted by the browser, so a determined player could fake one; the function only rejects impossible values.
