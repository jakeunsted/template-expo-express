---
name: start-project
description: Turn a fresh copy of this template into a named, running project, and optionally strip out the example notes feature. Use when someone has just cloned or generated the repo, or asks to rename it, set it up, or remove the example.
---

# Start a project from this template

## 1. Set up

1. Ask for the project name if it was not given. It must be lowercase words joined by hyphens.
2. Ask for the bundle id, such as `com.acme.myproject`. It should start with a domain they own, reversed. It cannot change once the app is in a store, so do not make one up. If they have not decided, leave it out: the app gets a `com.example` id, which works in development but cannot be published.
3. Check port 5432: `lsof -nP -iTCP:5432 -sTCP:LISTEN`. If something is using it, pass `--db-port 5433` below.
4. Run, in this order:

   ```bash
   npm install
   npm run setup -- <name> --bundle-id <bundle id>
   docker compose up -d --wait
   npm run db:migrate
   npm test
   ```

`setup` never overwrites an existing `.env`. If one already exists with the wrong port, edit it.

## 2. Make it theirs

- Rewrite the opening of `README.md` for the new project and remove the screenshots.
- Replace the colours in `apps/mobile/theme.js`, and the matching `#2447d8` backgrounds in `apps/mobile/app.json`.
- Replace `icon.png` (1024 × 1024, no transparency) and `icon-foreground.png` (transparent, artwork inside the middle two thirds) in `apps/mobile/assets`.
- Update the contact details in `SECURITY.md`.
- Check that `LICENSE` names the right person, or remove it for private work.

## 3. Remove the notes example, only if asked

Build the first real feature before doing this. Notes is the pattern that `add-api-resource` and `add-screen` point to.

Delete:

- `apps/api/src/db/migrations/0002-create-notes.ts`. If migrations have been applied, first run `npm run db:rollback` twice, which reverts 0003 and then 0002. Run `npm run db:migrate` after deleting the file
- `apps/api/src/models/note.ts`, `services/notes.service.ts`, `routes/notes.routes.ts`, and `apps/api/test/notes.test.ts`
- `apps/mobile/src/app/note/` and `apps/mobile/src/lib/notes.ts`
- the notes section of `packages/shared/src/index.ts`

Then fix what pointed at them: the route in `apps/api/src/app.ts`, the `note/[id]` and `index` screens in `apps/mobile/src/app/_layout.tsx`, the sign-in text in `AuthForm.tsx`, and the `/notes` calls in `apps/mobile/test/session.test.ts`. Replace `apps/mobile/src/app/index.tsx` with the new first screen. Keep the file, because it is the app's start page.

## Done when

`npm run typecheck`, `npm test` and `npm run build` pass, and `APP_NAME` in `packages/shared/src/index.ts` is the new name. The app opens in a simulator or emulator and you can register.
