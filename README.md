# Expo + Express template

[![CI](https://github.com/jakeunsted/template-expo-express/actions/workflows/ci.yml/badge.svg)](https://github.com/jakeunsted/template-expo-express/actions/workflows/ci.yml)

A TypeScript starting point for phone apps: an Expo app for iOS and Android, an Express 5 API and Postgres in one repository. Accounts and sessions already work, a small notes feature shows how the pieces fit together, and Cursor, Claude Code, Codex and Gemini CLI all get instructions and skills written for this codebase.

Building a website instead? See [template-nuxt-express](https://github.com/jakeunsted/template-nuxt-express), which has the same API.

| Sign in | Notes | Dark mode |
|---|---|---|
| <img src="docs/sign-in.jpg" alt="Sign-in screen with email and password fields" width="240"> | <img src="docs/notes.jpg" alt="Notes screen listing three notes" width="240"> | <img src="docs/notes-dark.jpg" alt="The same notes screen in dark mode" width="240"> |

## What you get

- **Accounts:** register, sign in, sign out. Sessions renew themselves, and end after 28 days unused or 90 days in total.
- **An example feature:** create, edit and delete notes, from the database table to the screen.
- **One set of rules:** the API's request schemas and the types the app uses come from one shared package.
- **Tests that mean something:** API tests run over HTTP against a real Postgres database, including two people trying to read each other's data.
- **Ready to build on:** migrations, a Dockerfile for the API, and GitHub Actions that bundle the app for both platforms.

**Stack:** Node 26, TypeScript, Expo SDK 58, React Native, Expo Router, TanStack Query, NativeWind 4, Express 5, Sequelize 6, Postgres 18, zod, Vitest, Turborepo.

## Quick start

You need [Node 26](https://nodejs.org) or newer, [Docker](https://www.docker.com), and one of: Xcode for the iOS Simulator, Android Studio for an emulator, or a phone with [Expo Go](https://expo.dev/go).

Choose **Use this template** on GitHub, clone your new repository, then:

```bash
npm install
npm run setup -- my-project --bundle-id com.example.myproject
docker compose up -d --wait
npm run db:migrate
npm run dev:api
```

In a second terminal:

```bash
npm run ios
```

Use `npm run android` for an emulator. For a phone, join the same Wi-Fi as your computer and scan the QR code that either command prints.

`npm run setup` names the project, creates the `.env` files and generates a signing secret. The bundle id is the app's permanent name in both stores, so use a domain you own before you publish. If port 5432 is already in use, add `--db-port 5433`.

## Structure

```
apps/
  api/                 Express API
    src/routes/        read the request, call a service
    src/services/      logic and database access
    src/models/        Sequelize models
    src/db/migrations/ table changes, in order
    test/
  mobile/              Expo app
    src/app/           screens. The file name is the route
    src/components/    shared pieces
    src/lib/           session, API calls, data hooks
    theme.js           colours, light and dark
packages/
  shared/              zod schemas and types used by both
.agents/skills/        skills for AI coding agents
scripts/setup.mjs
```

## Commands

| Command | Does |
|---|---|
| `npm run dev:api` | Starts the API on port 3001, and reloads on changes |
| `npm run ios`, `npm run android` | Starts Metro and opens the app |
| `npm run dev` | Starts the API and Metro in one terminal, without Metro's keyboard shortcuts |
| `npm test` | Runs every test. Postgres must be running |
| `npm run typecheck` | Checks types |
| `npm run build` | Bundles the app for iOS and Android |
| `npm run db:migrate` | Applies new migrations |
| `npm run db:rollback` | Reverts the latest migration |

Tests use their own `app_test` database, created automatically.

## Settings

`apps/api/.env`

| Name | Default | |
|---|---|---|
| `DATABASE_URL` | | Required |
| `JWT_SECRET` | | Required, at least 32 characters |
| `PORT` | `3001` | |
| `ACCESS_TOKEN_TTL_SECONDS` | `600` | |
| `REFRESH_TOKEN_TTL_DAYS` | `28` | |
| `SESSION_MAX_DAYS` | `90` | Everyone signs in again after this long, however active they are |
| `TRUST_PROXY` | `0` | How many proxies are in front of the API |
| `CORS_ORIGINS` | none | Only for browsers, such as the web preview. Phone apps do not need it |

`apps/mobile/.env`

| Name | Default | |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | port 3001 on your computer | Leave it out in development. Required for builds you give to other people |

Anything named `EXPO_PUBLIC_` is compiled into the app, where anyone can read it. Never put a secret there.

The root `.env` holds `POSTGRES_PORT` for Docker Compose.

## How sign-in works

```
app ──Bearer token──▶ Express ──▶ Postgres
```

- The refresh token is kept in the iOS Keychain or Android Keystore through `expo-secure-store`. The access token is only ever held in memory.
- Access tokens last 10 minutes. When one runs out, the app swaps the refresh token for a new pair and repeats the request. Simultaneous requests share that one swap.
- Each refresh token works once, and only its hash is stored. If a used one turns up again more than 15 seconds later, that whole session ends, because someone may have copied it.
- Being offline never signs anyone out. Only the API turning down the refresh token does.
- Passwords are hashed with bcrypt. Sign-in and registration are limited to 20 attempts per address every 15 minutes. After 50 failures on one account, each address gets only 3 tries at it. Accounts are never locked, because that would let anyone shut out their owner.

Signing out ends the session straight away, but an access token already issued stays valid until it expires.

**Not included:** email verification, password reset and social sign-in. Add the first two before you open registration to the public.

## Add a feature

Follow the notes example from bottom to top:

1. A migration in `apps/api/src/db/migrations`
2. A model, a service and routes in `apps/api/src`
3. Schemas and types in `packages/shared`
4. A test in `apps/api/test`
5. Data hooks in `apps/mobile/src/lib` and a screen in `apps/mobile/src/app`

With an AI agent, ask it to use the `add-api-resource` and `add-screen` skills.

## AI coding agents

`AGENTS.md` holds the commands and rules for this codebase, and `.agents/skills` holds the skills.

| Agent | Reads instructions from | Reads skills from |
|---|---|---|
| Cursor, Codex | `AGENTS.md` | `.agents/skills` |
| Gemini CLI | `AGENTS.md`, set in `.gemini/settings.json` | `.agents/skills` |
| Claude Code | `CLAUDE.md`, which imports `AGENTS.md` | `.claude/skills`, links to the same folders |

A good first message: *"Use the start-project skill to set this up as my-project."*

Written for this template: `start-project`, `add-api-resource`, `add-screen`. The others are credited in [THIRD_PARTY_SKILLS.md](THIRD_PARTY_SKILLS.md).

Gemini CLI ignores a project's skills until you trust its folder, which it asks about the first time you open it there.

On Windows, turn on Developer Mode and run `git config --global core.symlinks true` before cloning, or Claude Code will not find the skills.

## Deploy

**API.** Build the image from the repository root:

```bash
docker build -f apps/api/Dockerfile -t my-api .
```

1. Give it `DATABASE_URL`, a new `JWT_SECRET`, and `TRUST_PROXY=1` if your host puts a proxy in front of it.
2. Before each release, run `node src/db/migrate.ts up` in the image.
3. Serve it over HTTPS. Release builds of the app refuse plain HTTP by default.

`GET /health` answers 200 when the database is reachable and 503 when it is not. Rate limits are held in memory, so move them to Redis before running several copies.

**App.** This template does not set up store builds, because they need your own Expo, Apple and Google accounts. [EAS Build](https://docs.expo.dev/build/introduction/) is the usual route:

1. Set your own bundle id in `apps/mobile/app.json` and replace the icons in `apps/mobile/assets`.
2. Run `npx eas-cli@latest build:configure` from `apps/mobile`.
3. Set `EXPO_PUBLIC_API_URL` to your live API in the EAS environment, then build.

Expo Go only includes Expo's own native modules. Once you add another one, switch to a development build. The `expo-dev-client` skill explains how.

## Troubleshooting

| Problem | Fix |
|---|---|
| `port is already allocated` | Something else uses 5432. Change `POSTGRES_PORT` in `.env` and the port in `apps/api/.env` |
| `JWT_SECRET must be at least 32 characters` | Run `npm run setup` |
| `relation "users" does not exist` | Run `npm run db:migrate` |
| The app cannot reach the API | Check that `npm run dev:api` is running. On a phone, use the same Wi-Fi and allow Node through your firewall. With `--tunnel` or `--localhost`, set `EXPO_PUBLIC_API_URL` yourself |
| Styles look out of date | Stop Metro, then run `npx expo start --clear` from `apps/mobile` |
| Expo Go says the project needs another version | Update Expo Go, or use the `expo-upgrade` skill |

## Security

Report a problem privately, as described in [SECURITY.md](SECURITY.md). Dependabot proposes dependency updates every week.

## Licence

[MIT](LICENSE)
