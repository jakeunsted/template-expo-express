# AGENTS.md

Instructions for AI coding agents. Cursor, Codex and Gemini CLI read this file directly. Claude Code reads it through `CLAUDE.md`.

## What this is

An npm workspaces monorepo run with Turborepo. Node 26 or newer.

- `apps/mobile`: Expo SDK 58, Expo Router, TanStack Query and NativeWind 4 (Tailwind 3). Metro runs on port 8081
- `apps/api`: Express 5, Sequelize 6 and Postgres, on port 3001
- `packages/shared`: zod schemas and types used by both

A request goes app → Express → Postgres. iOS and Android are the supported platforms. The web build is only a quick preview.

## Commands

Run from the repository root.

| Command | Does |
|---|---|
| `npm run dev` | Starts the API and Metro |
| `npm run ios`, `npm run android` | Starts Metro and opens a simulator or emulator. Needs `npm run dev:api` in another terminal |
| `npm run typecheck` | Checks types everywhere |
| `npm test` | Runs all tests. Needs `docker compose up -d` |
| `npm test --workspace=@app/api -- notes` | Runs one test file |
| `npm run build` | Bundles the app for iOS and Android, which catches import errors |
| `npm run db:migrate`, `npm run db:rollback` | Applies all pending migrations, or reverts the latest |

There is no linter. Before you call work finished, run `npm run typecheck` and `npm test`.

## Rules

**API**
- Node runs the TypeScript directly. Relative imports need the `.ts` extension, and `enum`, parameter properties and other syntax that generates code will not work.
- Routes parse input and call a service. Services hold the logic and all database access.
- Parse every request body and id with zod. Keep request schemas in `packages/shared`.
- Filter every query on personal data by the signed-in user. Return 404 for rows that belong to someone else.
- Throw `HttpError` for expected failures. Express 5 catches rejected promises, so routes need no `try`/`catch`.
- Change tables only through a new migration. Never edit a committed one and never call `sequelize.sync()`.
- Read environment variables from `src/env.ts`, not `process.env`. Add new ones to `.env.example` too.

**Mobile**
- All API calls go through `request()` in `apps/mobile/src/lib/session.ts`, which adds the token and renews it. Do not call `fetch` from a screen.
- The refresh token stays in `expo-secure-store` and the access token in memory. Never put either in AsyncStorage, a log or a URL.
- Anything named `EXPO_PUBLIC_` is compiled into the app and readable by anyone. Never put a secret there.
- Install native packages with `npx expo install <package>` from `apps/mobile`, so the version matches the SDK.
- Style with `className` and the colour names in `apps/mobile/theme.js`, which already handle dark mode. Do not use `dark:` classes. This is Tailwind 3, so ignore Tailwind 4 syntax.
- `ios/` and `android/` are generated and not committed. Change native settings in `app.json`.

**Everywhere**
- Never commit `.env` files or secrets.
- Prefer what is already here over a new dependency.

## Skills

Skills live in `.agents/skills`. `.claude/skills` holds links to the same folders, so edit only the originals.

- `start-project`: name and set up a fresh copy of this template
- `add-api-resource`: a new table and its endpoints
- `add-screen`: a new screen in the app
- `expo-router`, `expo-data-fetching`, `expo-dev-client`, `expo-upgrade`, `react-native-best-practices`, `frontend-design`: framework and design guidance
- `tdd`, `diagnosing-bugs`, `code-review`: ways of working. The issue tracker is GitHub Issues, through the `gh` CLI
