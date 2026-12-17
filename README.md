# The Arcade

A SvelteKit app with small browser games: a mini crossword, 2048, two-player **Battleship**, live multiplayer **Liar's Dice**, a site-wide **chat** and a **high score** page. Everything is TypeScript in strict mode.
The game rules come from my own package, [`@zixial3/arcade-core`](https://www.npmjs.com/package/@zixial3/arcade-core); Battleship's accounts and game state live in [arcade-api](https://github.com/zixial3/arcade-api).

## Routes

| Route                     | Page                                                   |
| ------------------------- | ------------------------------------------------------ |
| `/`                       | Landing page                                           |
| `/crossword`              | 5×5 mini crossword                                     |
| `/2048`                   | 2048                                                   |
| `/games`                  | Every game                                             |
| `/games/liars-dice`       | Open rooms; create a room or join by code              |
| `/games/liars-dice/:code` | One live room (players, spectators)                    |
| `/high-score`             | Most wins across Liar's Dice and Battleship            |
| `/chat`                   | One chat room for everyone                             |
| `/games/battleship`       | Your games, games waiting for a player, recent results |
| `/games/battleship/:id`   | One game                                               |
| `/login`, `/register`     | Accounts (with an optional 50×50 picture)              |
| `/about`, `/contact`      | About and contact                                      |

## How Battleship data flows

The browser never talks to the API. Everything goes through the SvelteKit server:

- `hooks.server.ts` reads the `arcade_session` cookie (httpOnly) and asks the API who is logged in.
- **Load functions** fetch games (`+page.server.ts`).
- **Form actions** create, join and fire (`?/create`, `?/join`, `?/challengeAi`, `?/shoot`). They work without JavaScript, and with it (`use:enhance`) show pending states.
- **`+server.ts` endpoints** serve avatars (`/avatars/:id`) and the game version used for polling.

`src/lib/server/api.ts` is the only place that calls the API; it sends the session token as a Bearer header.

## Live games (WebSocket)

Liar's Dice and chat are live. The app uses two connections to arcade-api:

1. **HTTP, from the SvelteKit server** (as in Project 3): room lists, creating and joining rooms, high scores.
2. **WebSocket, straight from the browser** to the API's `/ws`, for live state.

A socket must know who it belongs to without exposing the session cookie. So the browser asks `POST /realtime/ticket` (a `+server.ts` endpoint), which calls the API with the session and returns a signed ticket that expires in 30 seconds. The browser sends it as its first socket message. Logged-out visitors get a spectator ticket and can watch any room.

`src/lib/realtime/client.svelte.ts` keeps the socket alive: on any drop it fetches a new ticket, reconnects with backoff, and rejoins the room, and the server replies with the full state, including the player's own dice. Every message is typed with `ClientMessage` / `ServerMessage` from `@zixial3/arcade-core`, the same types the API uses.

The rules, variant and disconnect policy are documented in arcade-api's README.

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
    realtime/client.svelte.ts the reconnecting WebSocket client
    dice/words.ts             wording for bids and players
    components/dice/          Die, PlayerList, BidForm, RevealPanel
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

Run [arcade-api](https://github.com/zixial3/arcade-api) next to it (`npm run dev:memory` needs no database). The socket address is derived from `API_URL` (`http` → `ws`, plus `/ws`).

`npm run check` runs svelte-check; `npx tsc --noEmit` also passes.

## Deploy (Render)

`render.yaml` describes the web service: build with `npm install && npm run build`, start with `node build`. Set these environment variables in Render:

| Variable       | Value                                                                      |
| -------------- | -------------------------------------------------------------------------- |
| `API_URL`      | The arcade-api service URL, e.g. `https://arcade-api.onrender.com`         |
| `ORIGIN`       | This app's own URL, e.g. `https://arcade.onrender.com` (no trailing slash) |
| `NODE_VERSION` | `24`                                                                       |
