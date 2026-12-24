# AGENTS.md

Guidance for AI coding agents working in this repository.

## Overview

**Snake Battle** is a competitive snake game for the browser, built with Phaser 3, Express and Socket.io in TypeScript. It is a portfolio project made by friends in their spare time, so each phase must end as something playable.

- Modes: solo, or two players on the same keyboard (P1 uses WASD, P2 uses the arrow keys, P pauses)
- Four difficulty levels, which change the tick speed and the number of fruits
- Game design: `docs/snake-battle.md`. Phases and completion criteria: `docs/plano-de-desenvolvimento.md`

### What exists today

- Phase 0 (solo) is done and local two-player mode is playable (Phase 1).
- Power-ups and obstacles have constants in `src/shared/constants.ts` but no types, objects or gameplay. They belong to Phases 2 and 3.
- The server only answers `/api/health` and `/api/config`, serves the build and logs socket events. The files in `src/server/routes/` and `src/server/models/` are placeholders and are not mounted.

Do not build online, account or leaderboard features (Phase 4) while working on Phases 0 to 3.

## Commands

```bash
npm run dev            # server (3000) + client (5173) with hot reload
npm test               # Vitest, single run
npx vitest run src/client/objects/Snake.test.ts   # one file
npm run lint -- --fix  # ESLint
npm run format         # Prettier, rewrites files
npm run build          # client (Vite) + server (esbuild)
```

Requires Node.js 24 (`.nvmrc`). Copy `.env.example` to `.env` first.

Every push to `main` runs the tests and publishes the client to GitHub Pages under `/snake-battle/` (`VITE_BASE_URL`). Only the client goes there, so the published game cannot depend on the server.

## Architecture

One `package.json`, split by folder: `src/client/` (Phaser), `src/server/` (Express and Socket.io), `src/shared/` (types and constants used by both).

- **Imports across layers use the aliases** `@client/*`, `@server/*`, `@shared/*`, never `../../shared`. Vite resolves only `@`, `@client` and `@shared`; a new alias must go in `tsconfig.json`, `vite.config.ts` and `vitest.config.ts`.
- **The game is tick-based.** A Phaser timer in `GameScene` calls `onTick()` every `GAME_SPEEDS[difficulty]` ms. `update()` is empty on purpose: do not put game rules there.
- **Direction input is a queue of two turns** in `Snake.setDirection()`, which also blocks 180-degree reversals. `move()` checks again before applying the turn.
- **Scenes** orchestrate, **objects** hold state, **ui** renders the interface, **network** communicates. One class per file.
- **The canvas draws only the board.** Menu, score, pause and result are HTML in `src/client/ui/`, rendered in the side panel of `index.html`.
- **Interface colors, type and spacing come from tokens.** `src/client/styles/tokens.css` and `familia.css` are copies from `caramelotech/.github/brand`: do not edit them. Game tokens (`--sb-*`) are at the top of `interface.css`.
- **Board colors come from the scenario**, never from the interface tokens. Each scenario in `src/client/scenarios/` paints the floor and the wall ring and defines both snake palettes. See `docs/cenarios.md`.
- **Interface text** goes through `t()` from `@client/i18n`. A new key must be added to `types.ts` and to both locales, `en` and `pt-BR`.

## Conventions

- Reuse the types in `src/shared/types.ts` and the constants in `src/shared/constants.ts`. Do not hardcode balancing values or duplicate types between client and server.
- Avoid `any` without a comment that explains it. ESLint does not catch it.
- Do not create objects in code that runs on every tick or frame. Compute them in `create()` and reuse them.
- Files with a class use PascalCase (`GameScene.ts`). Constants use UPPER_SNAKE_CASE. Booleans start with `is` or `has`.
- Import order: external packages, `@shared`, then the same layer.
- Comments explain why, not what.
- Tests sit next to the code (`Snake.test.ts`) and run in jsdom.

## Git

- Branches: `feature/`, `fix/`, `docs/`, `refactor/`
- Conventional Commits, for example `fix(snake): prevent 180-degree reversal on same tick`
- [Contributing guide](https://github.com/caramelotech/.github/blob/main/.github/CONTRIBUTING.md) and [pull request template](https://github.com/caramelotech/.github/blob/main/.github/PULL_REQUEST_TEMPLATE.md) are shared by the organization
