<div align="center">

<img src="docs/logo.svg" width="72" alt="">

# O(n)ward

**Practice coding interviews until the pattern is obvious.**

Big O, and the way forward: 67 classic problems on a guided path, with tests in the browser,<br>
reviews that come back at the right time, and the questions an interviewer would ask next.

[**Open the app**](https://o-n-ward.vercel.app) · no account needed

![Next.js](https://img.shields.io/badge/Next.js_16-1f1f1e?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-1f1f1e?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-1f1f1e?logo=typescript&logoColor=3178c6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-1f1f1e?logo=tailwindcss&logoColor=38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-1f1f1e?logo=supabase&logoColor=3ecf8e)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/home-light.png">
  <img src="docs/home-dark.png" alt="Home: the next problem, what's done today, a calendar and the path">
</picture>

</div>

## Why

Solving a problem once doesn't mean you can solve it a month later, or explain it out loud. O(n)ward treats each problem as three steps, then brings it back until it sticks.

## Three steps per problem

**1. Understand.** Say the problem in your own words, sketch an approach and list what could break it, before writing any code.

![Understand: the problem on the left, a three-part plan on the right](docs/understand.png)

**2. Solve.** Write TypeScript in a real editor. Run tries the examples, Submit runs every test, and a failure shows the input and a diff. A timer keeps your best time, so each review is a chance to beat it.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/solve-light.png">
  <img src="docs/solve-dark.png" alt="Solve: description, code editor and test results">
</picture>

**3. Interview.** Answer follow-up questions about complexity, edge cases and trade-offs, compare with a strong answer, and rate yourself. The ones you missed come back at the next review.

![Interview: a question, your answer and a strong answer](docs/interview.png)

## A path, and reviews that keep it fresh

| Path | Reviews |
| --- | --- |
| ![The path, with its patterns grouped in stages](docs/path.png) | ![Today's reviews, a calendar and what's coming up](docs/reviews.png) |
| 17 patterns in 8 stages. Two solves in a pattern open the ones that build on it. You can also unlock everything in Settings. | Solved problems come back often in the first week, then after 7, 14, 30 and 60 days, from a blank editor. Settings has a daily and a more spaced schedule. Revealing the solution first earns no XP and restarts the schedule. |

Also: XP and levels, dark and light themes, a layout for coding on a phone, and optional accounts that sync your progress between devices.

## How it works

```mermaid
flowchart LR
  subgraph Browser
    E[Monaco editor] --> C[sucrase<br/>TypeScript to JavaScript]
    C --> W[Web Worker<br/>runs the tests]
    W --> P[Progress store]
    P <--> L[(localStorage)]
  end
  P <-->|only if signed in| S[(Supabase)]
```

- **Your code never leaves the browser to run.** It's compiled with [sucrase](https://github.com/alangpierce/sucrase) and runs in a Web Worker that is stopped after 5 seconds, so an infinite loop can't freeze the page.
- **The harness speaks LeetCode.** Arrays become linked lists and trees, in-place functions are checked by the argument they change, and design problems such as `MinStack` run one operation at a time.
- **The problem bank tests itself.** Every reference solution is checked against the hand-written answers, so a mistake in either one fails `npm test`.
- **Progress is local first.** When you're signed in, only the difference since the last sync is sent. Signing in merges what's in the browser with what's in the account.

## Run it locally

```bash
git clone https://github.com/cordovaeduarda/onward.git
cd onward
npm install
npm run dev     # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests, plus a check of every problem |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

To run without accounts, set `NEXT_PUBLIC_SUPABASE_URL=off`.

<details>
<summary><b>Project structure</b></summary>

```
src/
  app/                routes: home, problems, reviews, settings, login
  components/         screens and shared UI
    workspace/        the three steps, the editor and the test panel
  content/            problems, tests, hints, solutions, interview questions
  lib/runner/         compiles and runs solutions (worker and unit tests share it)
  lib/progress/       XP, reviews, unlocks, calendar: pure functions and a small store
  lib/sync/           what to send to Supabase and how to merge it
supabase/migrations/  database schema
```

</details>

<details>
<summary><b>Accounts and database</b></summary>

- Sign-in uses an emailed link, so there are no passwords.
- Row level security protects every table: people can only read and write their own rows.
- The Supabase URL and **publishable** key are in the code on purpose. That key is meant to be public. To use your own project, apply `supabase/migrations/` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Free Supabase projects pause after a week without activity. A [Vercel Schedule](https://vercel.com/docs/schedules) calls the database every Monday and Thursday to keep it awake.

</details>

<details>
<summary><b>Adding a problem</b></summary>

Add an object to the matching file in `src/content/problems/`. Write `expected` by hand for the examples (`example: true`). For large generated tests, leave it out and the reference solution fills it in. Then run `npm test`.

</details>

## Next

- Claude grades interview answers instead of you rating yourself
- More languages

---

<sub>Problem statements are written in our own words and link to the originals. Not affiliated with LeetCode.</sub>
