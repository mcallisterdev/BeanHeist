# Bean Heist: The Golden Egg Compound

A top-down stealth / survival game built with **Vite + React + TypeScript**. All visuals are procedurally drawn on HTML5 Canvas — no image assets.

## Play

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Goal

Steal **20 golden eggs** from Rory's compound as **Tommy G**. Stay fed on beans, trade loot with **Ben**, and survive the chaos caused by **Flat Matt**.

## Controls

| Key | Action |
|-----|--------|
| WASD | Move |
| Shift | Sprint |
| E | Interact / use consumable |
| Space | Duck |
| Q | Sidestep |
| C | Catch golden egg |
| T | Talk to Matt |
| R | Egg radar |
| G | Place glue |
| B | Bean magnet |
| F | Shield |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm test` — unit tests (speed curves, Rory scaling)

## Architecture

- **React** — menus, HUD, shop overlay
- **Canvas 2D** — procedural world rendering
- **Fixed-timestep loop** — 60Hz game updates
- **Zustand** — HUD state synced from game world

Game logic lives in `src/game/` with modular systems for player, Rory AI, combat, Matt, economy, and anti-frustration mechanics.
