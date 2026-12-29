---
name: add-screen
description: Add a screen or form to the Expo app, including signed-in screens and reading or changing data through the API. Use when building any new screen in apps/mobile.
---

# Add a screen

Read these first. They show the whole pattern:

| Piece | Example |
|---|---|
| List | `apps/mobile/src/app/index.tsx` |
| Form | `apps/mobile/src/app/note/[id].tsx` |
| Reading and changing data | `apps/mobile/src/lib/notes.ts` |
| Shared pieces | `apps/mobile/src/components/ui.tsx` |

1. Create `apps/mobile/src/app/<name>.tsx`. The file name is the route.
2. Register it in `_layout.tsx`, inside the `Stack.Protected` block that matches who may see it. A screen left out of both blocks opens for everyone. This decides what people see. The API is what protects the data.
3. Give it a `title` there.
4. Wrap forms in `Screen` from `ui.tsx`, which keeps fields above the keyboard. Use a `FlatList` for anything that can grow.

## Data

- Put one hooks file per resource in `src/lib`, like `notes.ts`. Reads use `useQuery`, changes use `useMutation` and update or invalidate the matching query.
- Always go through `request()` in `src/lib/session.ts`. It adds the token and renews it. Never call `fetch` from a screen and never handle tokens anywhere else.
- Import schemas and types from `@app/shared`, and check input with the schema before sending it.

## Every screen needs

- an empty state that says what to do next, separate from the loading state
- an error state using `ErrorText`, with a way to try again
- a visible label on every field, and buttons that say what they do
- a disabled button while saving, and the typed text kept if saving fails
- touch targets at least 48 points high (`min-h-12`)
- theme colour names such as `bg-card` and `text-muted`, never raw hex values, so dark mode keeps working

`className` works on React Native's own components and on `Link`. For any other component, register it once with `cssInterop` as `_layout.tsx` does.

## Done when

`npm run typecheck` passes, and you have used the screen in a simulator or emulator, signed in and signed out, in light and dark mode, with the keyboard open.
