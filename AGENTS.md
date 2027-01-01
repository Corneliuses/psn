# psn

Father–son PlayStation stats tracker for two players (Dad and Braidan): syncs play history and trophy data from PSN into committed JSON snapshots, derives displayable stats, and renders them as a website (`site/`) with a splash landing, per-player pages, a head-to-head comparison view, companion apps for the games both players play, and a game-help chat bot (Gemini, behind `server/`), in a dark, PlayStation-vibe UI.

## Repository Structure

```
psn/
├── src/
│   ├── psn/        # PSN API layer: auth, retry, fetch, raw→domain mapping
│   ├── snapshot/   # Snapshot persistence (data/<player>/<date>.json + latest.json)
│   ├── stats/      # Pure stat functions over snapshots — the only module a UI should read
│   ├── cli/        # `pnpm sync` entrypoint and psn.config.json loading
│   └── fixtures/   # Sample data powering tests and --dry-run (fake numbers, never commit as real)
├── data/           # Committed real snapshots, one dir per player key
├── test/           # Vitest suites, one file per module
├── site/           # Vite + React + TS static site — reads src/stats and data/*/latest.json only
│   ├── public/     # App icon set (favicon.ico, icon.svg, PNGs, manifest.json) — generated, committed
│   ├── deploy/     # amplify-rules.sh — applies amplify-rules.json (the SPA rewrite) to the Amplify app
│   ├── scripts/    # make-icon.ts — draws the "PlayStation corn" icon from theme.css tokens, renders the set
│   └── src/
│       ├── styles/     # theme.css — CSS-first Tailwind 4 `@theme` design tokens (single source of truth)
│       ├── motion/     # presets.ts — shared Motion variants/transitions all animation composes
│       ├── components/ # PlayStation component kit (GlassCard, StatTile, TrophyBadge, …) + AppShell
│       ├── companions/ # Companion-app content: one data file per game + the registry
│       ├── help/       # client.ts — the browser side of the help desk (POST /api/chat); speech.ts — read-aloud via the Web Speech API
│       ├── picker/     # Game picker: hand-kept two-player game list + pure matching rules
│       └── pages/      # Splash, Player, Compare, Discover, Together, Pick, Companion, Help, NotFound
├── server/         # `chat-server` package: Gemini proxy for the help desk + static server (Docker)
│   ├── src/
│   │   ├── contract.ts # The /api/chat wire types — the only server file `site/` imports
│   │   ├── help.ts     # Pure core: guardrail prompt, request validation, source contract
│   │   ├── gemini.ts   # fetch-based Gemini REST client (Google Search grounding on)
│   │   ├── app.ts      # node:http handler: /api/chat, /api/health, static site
│   │   ├── usage.ts    # AI Console usage reporting (token counts only; off without AI_CONSOLE_KEY)
│   │   └── index.ts    # Process entrypoint, env config
│   ├── deploy/         # aws-lambda.sh — idempotent Lambda + function URL rollout, Amplify wiring
│   └── test/           # Vitest, fixture-based with a fake Gemini — no key, no network
└── .claude/skills/ # Workflow skills installed from Corneliuses/agentic-config
```

This repo is a pnpm workspace (`pnpm-workspace.yaml`): the root package (`psn`) is the data-layer lib, `site/` is a separate workspace package depending on it via `workspace:*`, and `server/` (`chat-server`) is the help desk's API, which `site/` depends on for its wire types only.

## Tech Stack

- **Language**: TypeScript 5, strict mode, ESM (`type: module`)
- **Runtime**: Node 22+ (uses `process.loadEnvFile`, `util.parseArgs`)
- **PSN access**: [`psn-api`](https://github.com/achievements-app/psn-api) — import it only via `src/psn/api.ts` (CJS/ESM interop shim); never import `psn-api` functions directly elsewhere
- **Testing**: Vitest, fixture-based — no test may require credentials or network
- **Lint / Format**: ESLint (flat config, typescript-eslint)
- **Build**: tsup (library + CLI), tsx for running the CLI from source
- **Site UI** (`site/`): React 19 + Vite 7; [Tailwind CSS 4](https://tailwindcss.com) via `@tailwindcss/vite` (CSS-first `@theme`, no `tailwind.config.js`); [Motion](https://motion.dev) (`motion/react`) for animation; self-hosted display font via `@fontsource-variable/source-sans-3`; React Router 7. See **Designing views & components** below before building UI.
- **Help-desk chat server** (`server/`): plain `node:http` + the built-in `fetch` against the Gemini REST API (`generateContent` with Google Search grounding) — no framework, no SDK, no runtime dependencies. Bundled with tsup, run with tsx in dev.

## Commands

| Purpose | Command |
|---|---|
| Install deps | `pnpm install` |
| Lint | `pnpm lint` |
| Typecheck | `pnpm typecheck` |
| Test (all) | `pnpm test` |
| Test (single file) | `pnpm vitest run test/stats.test.ts` |
| Build | `pnpm build` |
| Sync snapshots (needs `.env`) | `pnpm sync` |
| Sync pipeline without credentials | `pnpm sync --dry-run` |

Before committing, lint, typecheck, tests, and build must all pass — for the root package, `site/`, and `server/` (see below).

### `site/` workspace commands

Run from the repo root via `pnpm --filter site <script>`, or `cd site && pnpm <script>`:

| Purpose | Command |
|---|---|
| Install deps (whole workspace) | `pnpm install` |
| Dev server | `pnpm --filter site dev` |
| Lint | `pnpm --filter site lint` |
| Typecheck | `pnpm --filter site typecheck` |
| Test | `pnpm --filter site test` |
| Browser smoke test (E2E) | `pnpm --filter site test:e2e` |
| Build | `pnpm --filter site build` |
| Regenerate the app icon set | `pnpm --filter site icons` |

`site` has its own ESLint config, TypeScript config, and Vitest suite, run separately from the root package's. Root `pnpm test` only runs `test/` (the data-layer lib); it does not run `site`'s tests.

`pnpm --filter site test:e2e` is a `@playwright/test` smoke suite (`site/e2e/`) that runs against the **production build** — its Playwright config runs `vite build` then serves `dist/` via `vite preview`, so a build-only break (e.g. a Node-only transitive import that breaks `vite build` while every jsdom test stays green) fails it, which the jsdom `pnpm --filter site test` run cannot catch. It needs a Playwright Chromium binary: locally the dev container pre-provisions one (`PLAYWRIGHT_BROWSERS_PATH`); CI runs it in a dedicated `site-e2e` job that installs Chromium via `playwright install --with-deps chromium`. The `e2e/` specs are excluded from the Vitest run, so `pnpm --filter site test` never launches a browser. `vite preview` has no chat server behind it, so the `/help` smoke test asserts the offline alert, not an answer.

**App icon**: `site/public/` holds the favicon, PWA manifest icons and iOS icon, all generated by `pnpm --filter site icons` (`site/scripts/make-icon.ts`) from one SVG mark — a corn cob (the family-name pun) whose kernels are the four shape glyphs, in PS-blue husk. The script reads its colors from `theme.css`, so change the mark there or in the script, regenerate, and commit the output; never hand-edit the rasters. It renders with the site's Playwright Chromium (`CHROMIUM_PATH` overrides the binary).

### `server/` workspace commands

The help desk's API, package name `chat-server`. Run via `pnpm --filter chat-server <script>`:

| Purpose | Command |
|---|---|
| Dev server on :8787 (needs `GEMINI_API_KEY` in the root `.env`) | `pnpm --filter chat-server dev` |
| Lint / Typecheck / Test / Build | `pnpm --filter chat-server lint` / `typecheck` / `test` / `build` |

The Vite dev server proxies `/api` to :8787, so `pnpm --filter site dev` alongside it gives the full help desk locally. The server's tests use a fake Gemini client and an injected `fetch` — they never need a key or the network, same rule as the root package.

**Hosting**: the site is static on Amplify, so the server is deployed separately as an AWS Lambda function behind a public function URL by `server/deploy/aws-lambda.sh` (run by the `Deploy chat server` workflow on pushes to `main` touching `server/`). The site reaches it through `VITE_CHAT_API_URL`, which the script sets on the Amplify app; the Lambda's `CHAT_ALLOWED_ORIGIN` lists the site's domains. Changing the API's URL shape or CORS behaviour means revisiting both ends of that link. The SPA rewrite that makes every route answer `index.html` with a 200 is an Amplify app setting kept in `site/amplify-rules.json` and applied by `site/deploy/amplify-rules.sh` (the `Apply site rewrite rules` workflow); a new route needs no rule change, but a new static file extension in `site/public` must be added to the rule's exclusion list, which `site/src/amplify-rules.test.ts` enforces. The `Dockerfile` is the alternative single-container deploy and stays buildable (CI's `docker-build` job enforces it). Every deploy path (`amplify.yml`, `deploy-server.yml`) runs the same lint → typecheck → test → build gate as CI before shipping; keep them in step with `ci.yml` when the gate changes.

## Architecture Rules

- **Data flows one way**: PSN API → `src/psn` → snapshot files in `data/` → `src/stats` → UI. `site/` reads `data/*/latest.json` snapshots and `src/stats` (via the `psn` workspace package) only — it must never import `src/psn/` directly.
- **`src/stats` stays pure**: snapshot in, stats out, no I/O. Every new stat function ships with fixture-based tests including empty-snapshot and tie cases.
- **Snapshots are diff-friendly**: stable key order, arrays sorted by stable IDs, 2-space indent, trailing newline. Preserve this — committed snapshot history doubles as the trend-analytics dataset.
- **`schemaVersion` guards `PlayerSnapshot`**: bump it and handle old versions in readers if the shape changes; committed history must stay loadable.
- **The help desk is controlled server-side**: the browser only ever calls `POST /api/chat` (`site/src/help/client.ts`), and the only server file `site/` may import is `server/src/contract.ts` (types + `CHAT_LIMITS`). The game-help-only guardrail (`SYSTEM_INSTRUCTION`), request limits, rate limits and the source contract (every answer carries ≥1 written source and ≥1 YouTube link, with a clearly-flagged search link filling a slot the model left empty) all live in `server/src/help.ts` and `app.ts` — never loosen them from the UI, and keep `help.ts` pure so its behaviour stays fixture-testable. The server never reads `data/` or `src/`.

## Designing views & components

The `site/` design system — a dark, PlayStation-vibe language — shipped across the "Design v1"
milestone (#15–#21). It is the single visual vocabulary for the site: **every new view or component
composes it rather than reinventing one.** The rules below are hard requirements, not suggestions.

### 1. Tokens are the single source of truth

- All colors, type sizes, radii, and shadows come from the CSS-first `@theme` block in
  **`site/src/styles/theme.css`**. Style with the generated token utilities (`bg-surface-0`,
  `text-ps-blue`, `shadow-glow`, `rounded-panel`, `text-display`, …). Motion timing is **not** a
  theme token — the `duration`/`easing` primitives live in `site/src/motion/presets.ts` (see
  Animation below).
- **Never introduce a raw hex color, a one-off shadow, or an ad-hoc duration/easing in a component.**
  If a value you need doesn't exist, extend it centrally rather than inline: colors, radii, and
  shadows get a new token in `theme.css`; durations and easings get a new entry in
  `motion/presets.ts`. Keeping the vocabulary central keeps it reusable and auditable.
- For small blue **text**, use `text-ps-blue-text` (the AA-compliant lighter variant). The brand
  `text-ps-blue` (#0070d1) only clears WCAG AA at large sizes — reserve it for large headings,
  glows, fills, and the focus ring.

### 2. Compose the kit before inventing a primitive

- Card-like and stat UI is built from the existing kit in **`site/src/components/`**: `GlassCard`
  (the shared elevated glass surface every card builds on), `StatTile`, `TrophyBadge`,
  `SectionHeader`, `AnimatedNumber`, and the redesigned `GameSection`. Compose these rather than
  re-styling surfaces or re-implementing count-ups.
- A genuinely new primitive (not expressible by composing the kit) also lives in
  `site/src/components/` and **ships with a component test** (render, accessible name,
  reduced-motion/jsdom-safe final state) in the same PR.
- `AnimatedNumber` renders its final value immediately under reduced motion and in jsdom (no
  timers), so component tests assert the **final** number, never intermediate animation state.

### 3. Animation composes the shared presets

- Every entrance/hover composes the shared presets in **`site/src/motion/presets.ts`** (`fadeRise`,
  `staggerChildren`, `glowPulse`, plus tokenized `duration`/`easing`) — do not redefine timing or
  easing inline.
- The app is wrapped in `<MotionConfig reducedMotion="user">`, so honour reduced motion — but note
  it only neutralizes **transform/layout** animations. An ambient non-transform loop (a `box-shadow`
  glow, an opacity pulse) keeps running, so gate those on `useReducedMotion()` explicitly (as
  `HeroIllustration` does). Under reduced motion every page must render **complete and static** — no
  content stuck at an initial animation state.
- `glowPulse` layers the base `--shadow-panel` under the glow in every keyframe so an elevated
  surface keeps its drop shadow while pulsing.

### 4. Route & shell structure

- Every route renders inside **`AppShell`** (`site/src/components/AppShell.tsx`), the persistent
  header/nav. Its nav links derive from `players` (**never hardcode player keys**), and the route
  structure in `site/src/App.tsx` must stay intact.
- Route-level page transitions are centralized in `App.tsx`: the routed content is wrapped in
  `<AnimatePresence mode="wait">` + `RouteTransition` (keyed by `location.pathname`, with
  `<Routes location={location}>`). Each page owns only its **own** internal entrance stagger — never
  add a second route-level transition, and keep `AppShell` **outside** the animated region so the
  header stays persistent.

### 5. PlayStation-vibe boundaries

- **Dark-only** theme — there is no light mode; don't add one or design for it.
- The four shape glyphs (△ ○ ✕ □) and their `--color-shape-*` tokens are **decorative motifs only**:
  render them `aria-hidden` and never as the sole carrier of meaning.
- The trophy-metal colors (`--color-trophy-bronze/silver/gold/platinum`) are **reserved for trophy
  data** — don't repurpose them as general accents.
- **No Sony logos or trademarked assets.** The vibe is evoked with original silhouettes and the four
  abstract shapes; never import or recreate PlayStation branding.

### 6. Ship checklist for any new view

Before a view is done, confirm all of:

- [ ] **Semantics**: roles and accessible names are testable in jsdom (headings by role/name, one
  `listitem` per item, decorative images have empty `alt` / are `aria-hidden`).
- [ ] **Contrast**: every text/surface pair meets WCAG AA (4.5:1 body, 3:1 large text) using
  existing token pairs — fix contrast by adjusting tokens centrally, not per-usage.
- [ ] **Keyboard**: logical focus order; the PS-blue `:focus-visible` ring is visible on every
  interactive element; decorative animations never receive focus.
- [ ] **Motion**: entrance choreography is composed from the presets and resolves to a complete
  static state under reduced motion.
- [ ] **Gate green**: `pnpm --filter site lint`, `pnpm --filter site typecheck`,
  `pnpm --filter site test`, and `pnpm --filter site build` all pass.

## Adding a companion app

The **Together** section (`/together`) is content-driven: each game is one data file under
`site/src/companions/`, registered in `companions/index.ts`. The grid, routes, section accents and
tests all derive from that array.

The [`add-companion-app`](./.claude/skills/add-companion-app/SKILL.md) skill is the procedure for
adding one, with a script for the `psnTitleNames` lookup. The rules below are the constraints it
works within, and they hold whether or not the skill is used.

- **Content is data, never markup.** A companion file exports a `Companion` object (see
  `companions/types.ts`); no component reads raw HTML from it. Adding a game must not require a
  component or route change — if it does, the module shape is missing something, so extend
  `types.ts` and the rendering module rather than special-casing one title.
- **Every module is optional.** `CompanionPage` renders only the modules a title declares, and
  advances the △ ○ ✕ □ section accent per rendered module — so a title that skips the map still gets
  a clean accent sequence. New modules follow the same pattern.
- **`psnTitleNames` is the link back to the data layer.** List every name PSN spells the game by
  (played titles *and* trophy lists — they differ). `titleStats` matches them with `nameKey` and
  sums across duplicate entries, so cross-gen and multi-SKU titles roll up correctly.
- **Never ship game art.** Tiles are text and shape glyphs only, and the map is an original,
  abstract zone drawing — not a reproduction of an in-game map. This is the same
  no-trademarked-assets rule as the rest of the site.
- **Colors come from tones, not hex.** Map and pin colors are named by *role* (`resource`,
  `creature`, `landmark`, `base`) in content and resolved to shape tokens in `config/tones.ts` —
  content files never name a color. Trophy metals stay reserved for trophy data.
- **Say what our content is.** Anything hand-written that could be mistaken for authoritative game
  data (map pins, our notes) carries a caption saying it describes our save, not the game.

## Adding a game to the picker

The picker (`/together/pick`) offers only games both players' snapshots contain **and** that are listed
in `site/src/picker/games.ts`, because PSN data doesn't say whether a game has a two-player mode. To
add one, append an entry there: check the console version's real two-player support first (`couch` vs
`online`), and give it the `vibes` that let the middle-ground suggestion reach it. `picker/pick.ts`
stays pure, with randomness passed in.

## Security & Secrets

- NPSSO tokens live in `.env` (gitignored) or CI secrets, one per player named in `psn.config.json` (`NPSSO_DAD`, `NPSSO_BRAIDAN`, `NPSSO_NADIA`). Never commit, log, or embed tokens in error messages — `PsnAuthError` names the env var, never the value.
- `GEMINI_API_KEY` (the help desk) lives in the same `.env` locally and as a secret on the deployed container — never as a `VITE_*` variable, which Vite would inline into the public bundle. The server sends it only as a request header and never echoes Gemini's error bodies (they can quote the request).
- `data/` holds only *real* synced snapshots. Dry-run output is fixture data and must not be committed as if it were real. **Exception:** `data/nadia/latest.json` is a committed *fixture* snapshot (generated via `sampleSnapshot()`), added in #41 so `site/` has something to render for her before her first real sync. The daily sync workflow overwrites it with genuine data once the `NPSSO_NADIA` secret is set; it must not be left in place after that. `data/dad/` and `data/braidan/` hold real synced data — never overwrite them with fixture output (note that `pnpm sync --dry-run` does exactly that — see #49 — so revert `data/` after a dry run).

## Working Rules

### Deferred work always gets a ticket

Any work you identify but defer out of the current change — a refactor you're not doing, an edge case you're not handling, a pre-existing failure you're not fixing — must have a GitHub issue created **immediately**, before you move on. If you write "I'll track this separately", "out of scope", or "in a follow-up", the very next action is creating that issue and linking it where you deferred the work (PR body, code comment, or review reply). Never defer work with only a prose note.

### Every PR has What / Why / How to test

Every pull request description must have three sections, in this order: **What was done**, **Why it was done**, and **How to manually test / verify**. `.github/pull_request_template.md` pre-fills this structure — fill it in, don't remove it. The "how to test" section must give a reviewer exact, runnable steps (commands, URLs, expected output), not a restatement of the test suite.
