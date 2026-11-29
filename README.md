# The Arcade

A SvelteKit app with small browser games: a mini crossword, 2048, and two-player **Battleship**.
The game rules come from my own package, [`@zixial3/arcade-core`](https://www.npmjs.com/package/@zixial3/arcade-core); Battleship's accounts and game state live in [arcade-api](https://github.com/zixial3/arcade-api).

## Routes

| Route                   | Page                                                   |
| ----------------------- | ------------------------------------------------------ |
| `/`                     | Landing page                                           |
| `/crossword`            | 5×5 mini crossword                                     |
| `/2048`                 | 2048                                                   |
| `/games/battleship`     | Your games, games waiting for a player, recent results |
| `/games/battleship/:id` | One game                                               |
| `/login`, `/register`   | Accounts (with an optional 50×50 picture)              |
| `/about`, `/contact`    | About and contact                                      |

## How Battleship data flows

The browser never talks to the API. Everything goes through the SvelteKit server:

- `hooks.server.ts` reads the `arcade_session` cookie (httpOnly) and asks the API who is logged in.
- **Load functions** fetch games (`+page.server.ts`).
- **Form actions** create, join and fire (`?/create`, `?/join`, `?/challengeAi`, `?/shoot`). They work without JavaScript, and with it (`use:enhance`) show pending states.
- **`+server.ts` endpoints** serve avatars (`/avatars/:id`) and the game version used for polling.

`src/lib/server/api.ts` is the only place that calls the API; it sends the session token as a Bearer header.

## Battleship features

- Your board and enemy waters side by side; hit, miss and sunk use different icons, not just colours
- Keyboard play: one tab stop for the board, arrow keys to move, Enter to fire
- Shots and the AI's replies are announced to screen readers
- Hit and miss animations, for both players
- Challenge the AI from a waiting game (the AI runs only on the server)
- Polling: while it's your opponent's turn, the page checks every 15 seconds and reloads only the game data
- Loading, empty and error states for every request

## Structure

```
src/
  hooks.server.ts             who is logged in, from the session cookie
  env.ts                      API_URL (server-only environment variable)
  app.css                     design tokens and base styles
  routes/                     one folder per page
  lib/
    server/                   API client, session cookie, form helpers (server-only)
    battleship/               square states and status text
    components/battleship/    TargetBoard, FleetBoard, BoardFrame, SquareIcon, FleetStatus, PlayerCard, GameList…
    components/layout/        SiteHeader, AccountMenu, LoadingBar, SiteFooter, SkipLink
    components/crossword/     Crossword, CrosswordCell, ClueList
    components/game/          2048: GameBoard, GameTile, ScoreBoard, ArrowPad, GameMessage, SeedForm
    game/game.svelte.ts       shared 2048 state, saved to localStorage
```

## Develop

```bash
npm install
cp .env.example .env    # API_URL, default http://localhost:3000
npm run dev
npm run check           # svelte-check
npm run build && node build
```

Run [arcade-api](https://github.com/zixial3/arcade-api) next to it (`npm run dev:memory` needs no database).

## Deploy (Render)

`render.yaml` describes the web service: build with `npm install && npm run build`, start with `node build`. Set these environment variables in Render:

| Variable       | Value                                                                      |
| -------------- | -------------------------------------------------------------------------- |
| `API_URL`      | The arcade-api service URL, e.g. `https://arcade-api.onrender.com`         |
| `ORIGIN`       | This app's own URL, e.g. `https://arcade.onrender.com` (no trailing slash) |
| `NODE_VERSION` | `24`                                                                       |
