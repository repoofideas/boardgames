# Board Game Guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A phone-first website, in English and Korean, that recommends board games to house guests and gives each of the host's 27 games a friendly page.

**Architecture:** Astro builds plain static pages from one YAML file per game. The picking rules are pure TypeScript functions that run in the guest's browser. Answers and a shuffle seed live in the page address, so going back never changes the list. GitHub Actions builds and publishes to GitHub Pages.

**Tech Stack:** Astro 7.5, TypeScript, Vitest 5, Playwright 1.66 with `@axe-core/playwright`, Fontsource fonts, `qrcode`.

**Spec:** `docs/superpowers/specs/2026-12-26-board-game-guide-design.md`. Video links: `docs/how-to-play-videos.md`. Look: `.superpowers/brainstorm/80737-1798301107/content/guest-flow-v2.html` (called "the mockup" below).

## Global Constraints

- Node >= 22.23.4. No server, database, tracking, or third-party request while a guest uses the site. YouTube opens only when tapped.
- Every internal link and asset goes through `href()` (Task 1), because the site lives under a sub-path such as `/boardgames/`.
- Every guest-facing string exists in English and Korean. Korean uses friendly 해요 style and is written as Korean, not translated line by line. Use the spec's exact copy where it gives any.
- Game titles are always in English. A Korean title is added beside it only in Korean mode.
- The repository will be public. Never commit the BGG token, the host's email address, or a photo containing GPS data. `.superpowers/` stays out of Git.
- Never suggest a game outside its supported player counts, or one flagged `askHost`.
- Never show an estimated BGG weight. No weight means no number and no bar.
- Every page has `<meta name="robots" content="noindex">`.
- End commit messages with `Co-Authored-By: Claude Code <noreply@anthropic.com>`.

## Review Focus

1. **A guest opens a shared or hand-edited suggestions link with missing or nonsense answers:** send them to the questions, never a blank page. Pinned in Task 5.
2. **An awkward group, such as one person, five experts, or 7+ staying all evening:** always at least one game that fits. Pinned in Task 2 with fixtures and Task 7 with the real games.
3. **The host uploads a sideways, huge, HEIC or location-tagged phone photo:** upright and small on the site; HEIC and GPS stop the build with a plain message. Pinned in Task 6.
4. **The host's YAML has a typo, a missing Korean line, or a colon in a sentence:** the build stops and names the file and field. Pinned in Task 3.
5. **A phone with storage blocked (private browsing):** the language switch still works for that page. Pinned in Task 4.

## Files

| Path | Responsibility |
|---|---|
| `astro.config.mjs` | `site` and `base` from `SITE_URL` and `BASE_PATH` |
| `src/lib/href.ts` | Prefix internal links with the base |
| `src/lib/pick.ts` | Picking rules |
| `src/lib/answers.ts` | Answers to and from the page address |
| `src/lib/game-schema.ts` | Shape and checks for one game file |
| `src/lib/format.ts` | Player and time text in both languages |
| `src/lib/colours.ts` | Named spine colours |
| `src/content.config.ts` | Loads `src/content/games/*.yaml` |
| `src/content/games/` | One file per game, `_template.yaml`, `photos/` |
| `src/layouts/Page.astro` | Head, fonts, language switch |
| `src/components/` | `T.astro` (both languages), `Spine.astro`, `Weight.astro` |
| `src/pages/` | `index`, `suggestions/index`, `games/index`, `games/[id]` |
| `scripts/` | `check-photos.ts`, `fetch-bgg.ts`, `make-qr.ts` |
| `.github/workflows/deploy.yml` | Test, build, publish |

---

### Task 1: Project that builds under a sub-path

**Files:**
- Create: `.gitignore`, `package.json`, `astro.config.mjs`, `tsconfig.json`, `playwright.config.ts`, `src/lib/href.ts`, `src/pages/index.astro` (placeholder heading)
- Test: `tests/unit/href.test.ts`

**Interfaces:**
- Produces: `href(path: string, base?: string): string`, where `base` defaults to `import.meta.env.BASE_URL`. Scripts: `dev`, `build` (`astro check && astro build`), `test` (Vitest), `e2e` (Playwright).

- [ ] **Step 1:** Run `git init -b main`. Ignore `node_modules/`, `dist/`, `.astro/`, `.superpowers/`, `.env`, `test-results/`, `playwright-report/`. Set this repository's `user.email` to the host's GitHub noreply address. If the host has not supplied it, ask before the first commit, because the global address would become public.
- [ ] **Step 2:** Install the stack at the versions above, plus `@astrojs/check`, `typescript`, `yaml` and `tsx`.
- [ ] **Step 3: Write the failing test**

```ts
test.each([
  ['/', '/boardgames/', '/boardgames/'],
  ['/games/cascadia/', '/boardgames', '/boardgames/games/cascadia/'],
  ['/games/', '/', '/games/'],
])('href(%s) under %s', (path, base, want) => expect(href(path, base)).toBe(want));
```

- [ ] **Step 4:** Run `npm test`. Expected: FAIL, `href` not found.
- [ ] **Step 5:** Implement `href`. In `astro.config.mjs`, read `SITE_URL` (default `http://localhost:4321`) and `BASE_PATH` (default `/boardgames`), with `trailingSlash: 'always'`. Playwright serves the built site with `astro preview` and has two projects: Chromium as Pixel 7 and WebKit as iPhone 14.
- [ ] **Step 6:** Run `npm test && npm run build`. Expected: PASS, and `dist/index.html` exists.
- [ ] **Step 7:** Commit `chore: set up Astro project`, including `docs/`.

### Task 2: Picking rules

**Files:**
- Create: `src/lib/pick.ts`
- Test: `tests/unit/pick.test.ts`

**Interfaces:**
- Produces:

```ts
export type Experience = 'new' | 'some' | 'lots';
export type Time = 'half' | 'hour' | 'evening';
export type Plan = 'pair' | 'single';
export interface PickGame {
  id: string; level: 1 | 2 | 3 | 4;
  players: number[]; andUp: boolean;   // andUp: any count above the largest listed also works
  maxMinutes: number; askHost: boolean;
}
export interface Answers { players: 1 | 2 | 3 | 4 | 5 | 6 | 7; experience: Experience; time: Time; plan?: Plan } // 7 means 7+
export type Picks =
  | { kind: 'list'; ids: string[]; stretched: boolean }
  | { kind: 'pair'; pairs: { opener: string; big: string }[] };
export function fits(game: PickGame, players: Answers['players']): boolean;
export function pick(games: PickGame[], answers: Answers, seed: number): Picks;
```

**Rules, in order.** Start from games that fit the group and are not `askHost`.

*Short visits* (`half` = 30 minutes or less, `hour` = 60 or less). Preferred levels: new 1–2; some 1–3; lots 2–4, else 1. Use the first of these that leaves any games:
1. Preferred levels, within the time.
2. Preferred levels, shortest first, `stretched: true`.
3. Any level, within the time.
4. Any level, shortest first, `stretched: true`.

Steps 1 and 3 choose up to 4 with a seeded shuffle. Steps 2 and 4 take the 4 shortest. Return ids sorted by level, then id.

*Evenings.* Big games come from tiers in order: new and some use 3, else 2, else 1; lots fills from 4, then 3, and uses 2, else 1, only if both are empty. Take up to 3, shuffled within each tier. `single` returns them as a list. `pair` matches them with shuffled openers (level 1, 30 minutes or less, different from the big game): pair *i* is `big[i % big.length]` with `openers[i % openers.length]`, for `max(big.length, openers.length)` pairs, dropping any that match a game with itself. If no pairs remain, return the `single` list.

- [ ] **Step 1: Write failing tests** using a `g(id, level, players, maxMinutes, extra?)` fixture helper:

```ts
test('7+ needs at least 7', () => {
  expect(fits(g('a', 2, [5,6,7,8,9,10,11], 90), 7)).toBe(true);
  expect(fits(g('b', 1, [2,3,4,5,6], 30), 7)).toBe(false);
  expect(fits(g('c', 1, [3], 20, { andUp: true }), 7)).toBe(true);
});
test('respects gaps in player counts', () => {
  const dune = g('dune', 4, [1,2,3,4,6], 120);
  expect([4,5,6].map(n => fits(dune, n as 4|5|6))).toEqual([true, false, true]);
});
test('never suggests askHost games', () => /* only askHost + one other game → only the other id */);
test('newcomers on a short visit never get level 3 or 4 while 1 or 2 fits', …);
test('experts get level 1 only when 2 to 4 leave nothing in the time', …);
test('stretches time before experience', () => {
  const games = [g('long2', 2, [4], 45), g('short4', 4, [4], 30)];
  expect(pick(games, { players: 4, experience: 'new', time: 'half' }, 1))
    .toEqual({ kind: 'list', ids: ['long2'], stretched: true });
});
test('newcomer evenings use level 3, never 4', …);
test('expert evenings fill from 4 then 3, up to 3', …);
test('every pair has a level 1 opener of 30 minutes or less and never repeats a game', …);
test('no opener fits → list of big games', …);
test('same seed gives same picks; some seed in 1..20 gives different ones', …);
test('empty catalogue → empty list, no throw', …);
```

Tests marked `…` assert exactly what their name says, on a small fixture that includes a tempting wrong answer.

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement. Use a small seeded generator such as mulberry32; do not call `Math.random`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: add game picking rules`.

### Task 3: Game files and their checks

**Files:**
- Create: `src/lib/game-schema.ts`, `src/lib/format.ts`, `src/lib/colours.ts`, `src/content.config.ts`, `src/content/games/_template.yaml`, `cascadia.yaml`, `flip-7.yaml`, `wyrmspan.yaml`, `pandemic-legacy-season-1.yaml`
- Test: `tests/unit/game-schema.test.ts`, `tests/unit/format.test.ts`, `tests/unit/colours.test.ts`

**Interfaces:**
- Consumes: `PickGame`.
- Produces: `gameSchema(photo: ZodType)`, `type Game`, `toPickGame(id: string, game: Game): PickGame`, `type Lang = 'en' | 'ko'`, `playersText(game, lang)`, `minutesText(game, lang)`, `COLOURS: Record<ColourName, { background: string; text: string }>`, collection `games` whose ids are file names.

One game file:

```yaml
title: Cascadia
titleKo:                 # optional
level: 2                 # 1 jump right in, 2 a small step up, 3 settle in, 4 host teaching
bggId: 295947            # optional
bggWeight:               # optional, filled in by the BGG script
players: [1, 2, 3, 4]
andUp: false
minutes: { min: 30, max: 45 }
colour: green            # sun, pink, green, tomato, blue, plum
askHost: false
photo:                   # optional, e.g. ./photos/cascadia.jpg
location:                # optional, both languages if used
themeShort:  { en: "…", ko: "…" }
theme:       { en: "…", ko: "…" }
description: { en: "…", ko: "…" }
whatYouDo:   { en: "…", ko: "…" }
pickItIf:    { en: "…", ko: "…" }
video:       { en: "https://…", ko: }   # ko optional
```

- [ ] **Step 1: Write failing tests**

```ts
// Each case edits one valid object; the error must mention the path.
test.each([
  ['missing Korean text', { theme: { en: 'x' } }, 'theme.ko'],
  ['blank text', { theme: { en: ' ', ko: 'x' } }, 'theme.en'],
  ['min above max', { minutes: { min: 60, max: 30 } }, 'minutes'],
  ['no player counts', { players: [] }, 'players'],
  ['level 5', { level: 5 }, 'level'],
  ['unknown field', { tilte: 'x' }, 'tilte'],
  ['non-YouTube video', { video: { en: 'https://example.com' } }, 'video.en'],
])('%s', …);
test('empty optional fields are valid', …);   // YAML gives null for all optional fields
test.each([
  [[1,2,3,4], false, '1 to 4 players', '1~4명'],
  [[1,2,3,4,6], false, '1 to 4, or 6 players', '1~4명 또는 6명'],
  [[2], false, '2 players', '2명'],
  [[3], true, '3 or more players', '3명 이상'],
])('playersText', …);
// minutesText: 30/45 → '30 to 45 min' / '30~45분'; 20/20 → '20 min' / '20분'
// colours: every pair has a WCAG contrast ratio of at least 4.5
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement with `z` from `astro/zod` and strict objects. The collection uses `glob({ base: './src/content/games', pattern: '[!_]*.yaml' })` and Astro's `image()` for `photo`. Fill the four starter files using the mockup's copy where it exists; take players and minutes from the publisher's page or rulebook, and record each source in `docs/game-facts.md`.
- [ ] **Step 4:** Run `npm test && npm run build`. Expected: PASS.
- [ ] **Step 5: Check the host's experience of a mistake.** Delete `theme.ko` from `flip-7.yaml` and build: the error must name `flip-7` and `theme.ko`. Then put an unquoted `Theme: cards` sentence in a value: the error must name `flip-7.yaml`. If either is missing, add a pre-build script that gives it. Restore the file.
- [ ] **Step 6:** Commit `feat: add game files with checks`.

### Task 4: Shared page, language switch and game pages

**Files:**
- Create: `src/layouts/Page.astro`, `src/components/T.astro`, `Spine.astro`, `Weight.astro`, `src/styles/global.css`, `src/pages/games/index.astro`, `src/pages/games/[id].astro`
- Test: `tests/e2e/language.spec.ts`, `tests/e2e/games.spec.ts`

**Interfaces:**
- Consumes: `Game`, `playersText`, `minutesText`, `COLOURS`, `href`.
- Produces: `<Page title={{en, ko}}>`, `<T en ko />`, `<Spine id game />` (root is `<a class="spine" data-game={id} data-level={level}>`), `<Weight game />`.

**Decisions:** `<T>` renders both languages as `<span lang="en">` and `<span lang="ko">`; CSS hides the one that doesn't match `<html lang>`. An inline script in `<head>` sets `<html lang>` before first paint from `localStorage.lang`, else Korean if `navigator.language` starts with `ko`, else English. It also updates the page title. Storage access is wrapped so a blocked phone still works. Spine minimum heights by level: 104, 136, 168, 200 px.

**Weight copy:** "Weight is how much thinking a game asks for. Uno sits near 1." / "머리를 얼마나 써야 하는지 나타내는 점수예요. 우노가 1점 정도예요." Without a score, the heading is the level name alone. Level lines:

| Level | English | Korean |
|---|---|---|
| 1 | Jump right in | 바로 시작할 수 있어요 |
| 2 | A small step up | 조금 더 생각해야 해요 |
| 3 | Settle in for the evening | 느긋하게 자리 잡고 하는 게임이에요 |
| 4 | Best with the host teaching | 집주인이 알려주면 더 좋아요 |

- [ ] **Step 1: Write failing browser tests**
  - A `ko-KR` phone starts in Korean and an `en-US` phone in English; switching persists after navigating and reloading; exactly one language is visible.
  - With `localStorage` throwing, tapping 한국어 still switches the page and nothing errors.
  - Browse all lists every game, sorted by level, with the count in the heading.
  - Cascadia's page shows sections in the spec's order, no weight number, and no location line.
  - Wyrmspan in Korean links to the English video with the text "영어 영상"; Cascadia in Korean links to the Korean one.
  - Pandemic Legacy shows "Ask the host first" on its page and spine.
  - Every page has `noindex`, makes no request outside its own origin, and has no axe violations.
- [ ] **Step 2:** Run `npm run build && npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement, matching the mockup's colours, type and spacing. Serve Gabarito and Noto Sans KR from Fontsource at 400, 500, 700 and 900. No photo: a panel in the spine colour with the title.
- [ ] **Step 4:** Run the tests. Expected: PASS. Take screenshots in both languages and compare them with the mockup.
- [ ] **Step 5:** Commit `feat: add bilingual game pages`.

### Task 5: Questions and suggestions

**Files:**
- Create: `src/lib/answers.ts`, `src/pages/suggestions/index.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/unit/answers.test.ts`, `tests/e2e/flow.spec.ts`

**Interfaces:**
- Consumes: `Answers`, `pick`, `toPickGame`, `<Spine>`.
- Produces: `toQuery(answers: Answers, seed: number): string`, `fromQuery(search: string): { answers: Answers; seed: number } | null`. Keys: `n`, `xp`, `t`, `plan`, `s`. `fromQuery` returns `null` for anything missing or invalid, including an evening without a plan. It ignores `plan` for shorter times.

**Decisions:** The questions are real radio groups. Submitting makes a new random seed and opens `/suggestions/?…`. That page contains every spine, hidden, plus the `PickGame` data as JSON; the script reveals and orders the chosen ones. "Change answers" returns to `/?…` with answers filled in. "Show another pair" advances in place and loops. Total time for a pair is the sum of both ranges.

**Headings:** "Good games for the {n} of you / {n}분께 딱 맞는 게임" with numbers, not words. For one person: "Good games for one / 혼자 하기 좋은 게임". For 7+: "Good games for a big group / 여럿이 하기 좋은 게임". Without JavaScript, show "Browse all games".

- [ ] **Step 1: Write failing tests**
  - Unit: `fromQuery(toQuery(a, s))` round-trips for all 84 valid answer sets (7 × 3 × 4 time-and-plan choices); `''`, `n=0`, `n=8`, `n=abc`, `xp=zzz`, and `t=evening` without a plan all return `null`.
  - Browser: the button stays disabled until every visible question is answered. "We live here now" reveals the fourth question; switching to an hour hides it and forgets its answer.
  - Browser: opening a game and going back shows the same list. "Change answers" keeps the answers. Submitting again may give a different seed.
  - Browser: a pair shows "Start with" and "Then" with a total time; "Show another pair" is hidden when there is only one.
  - Browser: `/suggestions/?n=99` lands on the questions.
  - Browser: the whole flow works by keyboard alone and has no axe violations in either language.
- [ ] **Step 2:** Run `npm test && npm run build && npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement, using the spec's exact question and answer copy.
- [ ] **Step 4:** Run the tests. Expected: PASS. Compare screenshots with the mockup.
- [ ] **Step 5:** Commit `feat: add questions and suggestions`.

### Task 6: Photos, publishing and the host's guide

**Files:**
- Create: `scripts/check-photos.ts`, `scripts/make-qr.ts`, `.github/workflows/deploy.yml`, `README.md`
- Modify: `package.json`
- Test: `tests/unit/check-photos.test.ts`, `tests/e2e/photo.spec.ts`

**Interfaces:**
- Produces: `checkPhoto(path: string): Promise<string | null>` (a plain problem message, or `null`). `npm run check:photos` runs before `astro build` inside `build`. `npm run qr -- <address>` writes `qr/board-games.svg` and `.png`.

- [ ] **Step 1: Write failing tests** with small generated images: a normal JPEG gives `null`; one with GPS data gives a message containing its file name and "location"; an HEIC file (by content, whatever its extension) gives a message containing "JPG". A temporary build with a 4000 px photo rotated by EXIF orientation produces an upright image no wider than 1200 px with no EXIF.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement with `exifr` and Astro's `Image`.
- [ ] **Step 4:** Write the workflow with `actions/checkout@v7`, `withastro/action@v6` and `actions/deploy-pages@v5`, on pushes to `main` and by hand. Run `npm test` before building. Set `SITE_URL` to `https://${{ github.repository_owner }}.github.io` and `BASE_PATH` to `/${{ github.event.repository.name }}`.
- [ ] **Step 5:** Write the README for someone who doesn't code:
  - Add a game in the browser: copy `_template.yaml`, name the new file, fill in each field (a table explains every one), keep the quotation marks, save.
  - Add a photo: turn off location before uploading (on iPhone, Options at the top of the photo picker). Explain why: the build blocks a tagged photo from the site, but the uploaded file is already public, so delete it and tell Claude, because deleting alone leaves it in the history.
  - Where to see whether an update worked, how to read the error, and that the live site stays as it was.
  - How to preview, make the QR code, and move to another host.
- [ ] **Step 6:** Run `npm test && npm run build && npm run e2e`. Expected: PASS. Follow the README exactly to add a made-up 28th game, confirm it appears, then remove it.
- [ ] **Step 7:** Commit `feat: add photo checks, publishing and host guide`.

### Task 7: All 27 games

**Files:**
- Create: the 23 remaining files in `src/content/games/`
- Modify: the four starter files, `docs/game-facts.md`
- Test: `tests/unit/catalogue.test.ts`

**Interfaces:**
- Consumes: `gameSchema`, `toPickGame`, `pick`.

- [ ] **Step 1: Write the failing test.** Read the real files and assert:
  - The spec's 27 games all exist at the spec's levels. Extra games are allowed, so the host's additions never break the build.
  - Both video links match `docs/how-to-play-videos.md` for each of the 27.
  - `askHost` is true for Pandemic Legacy. Dune does not support 5 (unless the rulebook check shows otherwise; then correct the spec too). `titleKo` for Magical Athlete is `야단법석 달리기`.
  - For all 84 answer sets and seeds 1 to 20: at least one game, every game fits the group, and none is `askHost`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL, 23 games missing.
- [ ] **Step 3:** Confirm players and minutes for each game from the publisher's page or rulebook and record the source in `docs/game-facts.md`. Mark anything unconfirmed there and tell the host; do not guess. Use the original Universal Monsters edition of Horrified and the 2026 Allplay edition of Container.
- [ ] **Step 4:** Write the text in both languages. Limits: `themeShort` 40 characters, `description` 90, others two sentences. Explain or avoid hobby words such as "deck-building", "co-op" and "worker placement". Mention Landmarks on the Cascadia page. Give nothing away about Pandemic Legacy's story.
- [ ] **Step 5:** Run `npm test && npm run build && npm run e2e`. Expected: PASS.
- [ ] **Step 6:** Commit `feat: add all 27 games`.
- [ ] **Step 7: Host review.** Give the host a preview they can open and the text of all 27 games in both languages. Apply their changes. **Do not publish before they approve.**

### Task 8: BGG weights

Build this now with a saved sample response. Run it for real when the host's token arrives; launch does not wait for it.

**Files:**
- Create: `scripts/fetch-bgg.ts`, `tests/fixtures/bgg-thing.xml`
- Modify: `src/components/Weight.astro`, `src/layouts/Page.astro`, `README.md`
- Test: `tests/unit/fetch-bgg.test.ts`, `tests/e2e/weight.spec.ts`

**Interfaces:**
- Produces: `parseThings(xml: string): { bggId: number; weight: number | null; minPlayers: number; maxPlayers: number; minMinutes: number; maxMinutes: number }[]`, `differences(game: Game, thing): string[]`, `npm run bgg`.

- [ ] **Step 1: Write failing tests:** the sample parses correctly; a weight of 0 becomes `null`; differences in players or minutes are reported and never written; only the `bggWeight` line of a file changes, with comments and order kept. In the browser, a game with a weight of 1.85 shows "Weight: 1.9 out of 5 / 난이도: 5점 중 1.9" and a bar, and the BGG credit appears on the site only when some game has a weight.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement. Read `BGG_TOKEN` from the environment, send it as a bearer token to `https://boardgamegeek.com/xmlapi2/thing?id=…&stats=1`, 20 ids at most per request. Stop with a plain message if the token is missing or refused. Never print it.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit `feat: add BGG weights`.
- [ ] **Step 6: When the token arrives:** read BGG's current terms, add the official "Powered by BGG" logo linked to BGG, confirm each `bggId` with the host's edition, run `npm run bgg`, and give the host the list of differences.

### Task 9: Launch

- [ ] **Step 1:** The host creates a public, empty repository named `boardgames` and sets Settings → Pages → Source to GitHub Actions.
- [ ] **Step 2:** Before pushing, search the full Git history for email addresses, tokens and `.superpowers/`. Expected: only noreply addresses.
- [ ] **Step 3:** With the host's go-ahead, push `main`. Expected: the workflow passes and the live address opens.
- [ ] **Step 4:** On a real iPhone and a real Android phone, go through every question path in both languages, and open one video.
- [ ] **Step 5:** Make the QR code for the live address and scan it with both phones.
- [ ] **Step 6:** The host edits one game on GitHub using only the README and sees the change go live.
