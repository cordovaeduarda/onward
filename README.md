# AlgoQuest

**Live:** https://algoquest-two.vercel.app

Gamified coding-interview practice. 67 classic problems (most of the "Blind 75"), grouped into 17 patterns that unlock in a skill tree. Problems run against real tests in the browser, come back on a spaced-repetition schedule, and finish with the follow-up questions an interviewer would ask.

## Features

- **Skill tree.** Solve 2 problems in a pattern to unlock the patterns that build on it. Inside a pattern, mediums unlock after an easy and hards after 2 mediums. There's a switch to unlock everything.
- **Test runner in the browser.** TypeScript is compiled with [sucrase](https://github.com/alangpierce/sucrase) and runs in a Web Worker. The worker is stopped after 5 s, so an infinite loop can't freeze the page. Linked lists and trees are converted from LeetCode-style arrays, in-place (`void`) functions are checked by inspecting the mutated argument, and design problems (`MinStack`, `Trie`, …) run an operation by operation script.
- **Spaced repetition.** A solved problem comes back after 1, 3, 7, 21 and 60 days and has to be solved again from a blank editor. Revealing the solution first earns no XP and restarts the schedule.
- **Mock interview.** Each problem has 3 or 4 follow-up questions (complexity, edge cases, trade-offs, variations) with model answers. You rate yourself to earn interview XP.
- **XP, levels and a daily streak.**
- **Accounts (optional).** Sign in with an emailed link and your progress syncs through Supabase. Without an account, progress stays in the browser, and it's carried over when you sign in.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest
npm run build
```

## How it's organised

```
src/
  content/            problem bank (statements in our own words, tests, hints, solutions, interview Q&A)
  lib/runner/         compile + harness (shared by the browser worker and the tests)
  lib/progress/       pure progress logic (XP, reviews, unlocks) + localStorage store
  components/         dashboard, problem workspace, editor (Monaco)
```

Each problem's reference solution is used in two ways. It fills in expected outputs for the large generated tests, and the test suite checks it against every hand-written expected output. A mistake in the data or in the solution fails `npm test`.

## Accounts and sync

Progress always lives in a local store (and localStorage). When someone is signed in, `src/lib/sync/engine.ts` compares each change with the last synced state and writes only the difference to Supabase. The comparison and merge logic is in `src/lib/sync/model.ts` and is unit tested.

- Schema: `supabase/migrations/`. Every table is protected by row level security, so a user can only read and write their own rows.
- The Supabase URL and **publishable** key are in the code on purpose. That key is meant to be public, and row level security is what protects the data. Override them with `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, or set `NEXT_PUBLIC_SUPABASE_URL=off` for local-only mode.

### Keeping the free database awake

Free Supabase projects pause after a week without activity. The `supabase-keepalive` schedule in `vercel.json` runs a private Vercel function (`src/app/api/keepalive/route.ts`) every Monday and Thursday. That function calls `public.keepalive()`, which just returns the database time.

## Adding a problem

Add an object to the matching file in `src/content/problems/`. Hand-write `expected` for the examples (`example: true`) and leave it out for large generated tests. Then run `npm test`.

## Roadmap

- Claude grades your interview answers instead of you rating yourself
- More languages through a sandboxed code runner
