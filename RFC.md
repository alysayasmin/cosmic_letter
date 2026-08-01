# RFC-001: Cosmic Letter — Build Spec

**Status:** Accepted (MVP)  
**Based on:** [PRD.md](./PRD.md)  
**Goal:** Lock technical decisions so the 3-hour build is mechanical, not exploratory.

---

## 1. Summary

Ship a single-page Astro app that lets a visitor:

1. Pick a preset star
2. Write an anonymous letter (≤ 500 chars)
3. Release it with a short CSS animation
4. Optionally view letters saved in `localStorage`

No backend. No accounts. Core logic is unit-tested with Vitest.

---

## 2. Decisions (locked)

| Topic | Decision | Why |
| --- | --- | --- |
| Framework | Astro + TypeScript | Matches project constraint |
| Styling | Vanilla CSS + CSS variables | No design-system overhead |
| Routing | Single page (`index.astro`) + step state | Faster than multi-route for 3h |
| State | Client JS step machine (`landing → pick → write → sending → success → list`) | Clear flow, easy to debug |
| Persistence | `localStorage` key `cosmic-letters` | No backend |
| Interactivity | One client script on `index.astro` (or one `.ts` island) | Prefer minimal JS over many islands |
| Tests | Vitest for `lib/letters.ts` only | Deterministic business logic |
| Animation | CSS class toggle + `animationend` | Simple, respects reduced motion |

---

## 3. File Map (create in this order)

```
cosmic_letter/
├── package.json
├── astro.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── PRD.md
├── RFC.md
└── src/
    ├── env.d.ts
    ├── pages/
    │   └── index.astro          # shell + step UI + client script
    ├── components/
    │   ├── Landing.astro
    │   ├── StarPicker.astro
    │   ├── LetterForm.astro
    │   ├── Success.astro
    │   └── LetterList.astro
    ├── lib/
    │   ├── types.ts
    │   ├── stars.ts
    │   └── letters.ts           # validate / save / load (TEST THIS)
    ├── styles/
    │   └── global.css
    └── tests/
        └── letters.test.ts
```

**Rule:** Build `lib/` + tests before UI. UI should only call lib functions.

---

## 4. Types

```ts
// src/lib/types.ts

export type Star = {
  id: string;
  name: string;
  tagline: string;
};

export type CosmicLetter = {
  id: string;
  starId: string;
  body: string;
  sentAt: string; // ISO 8601
};

export type Step =
  | "landing"
  | "pick"
  | "write"
  | "sending"
  | "success"
  | "list";

export type ValidationResult =
  | { ok: true; body: string }
  | { ok: false; error: string };
```

---

## 5. Star Catalog

```ts
// src/lib/stars.ts
import type { Star } from "./types";

export const STARS: Star[] = [
  { id: "sirius", name: "Sirius", tagline: "The brightest star in Earth's night sky" },
  { id: "vega", name: "Vega", tagline: "A summer beacon in the Lyra constellation" },
  { id: "betelgeuse", name: "Betelgeuse", tagline: "A red giant near the end of its life" },
  { id: "polaris", name: "Polaris", tagline: "The North Star — a fixed guide" },
  { id: "andromeda", name: "Andromeda Galaxy", tagline: "A neighbor 2.5 million light-years away" },
  { id: "orion-nebula", name: "Orion Nebula", tagline: "A stellar nursery visible to the eye" },
];

export function getStarById(id: string): Star | undefined {
  return STARS.find((s) => s.id === id);
}
```

**Minimum:** 5 entries. Do not fetch from an API.

---

## 6. Letter Logic (core API)

```ts
// src/lib/letters.ts

export const MAX_LETTER_LENGTH = 500;
export const STORAGE_KEY = "cosmic-letters";

export function validateLetter(raw: string): ValidationResult {
  const body = raw.trim();
  if (!body) return { ok: false, error: "Write something before releasing it." };
  if (body.length > MAX_LETTER_LENGTH) {
    return { ok: false, error: `Keep it under ${MAX_LETTER_LENGTH} characters.` };
  }
  return { ok: true, body };
}

export function createLetter(starId: string, body: string, now = new Date()): CosmicLetter {
  return {
    id: crypto.randomUUID(),
    starId,
    body,
    sentAt: now.toISOString(),
  };
}

export function loadLetters(storage: Storage = localStorage): CosmicLetter[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CosmicLetter[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLetter(letter: CosmicLetter, storage: Storage = localStorage): CosmicLetter[] {
  const next = [letter, ...loadLetters(storage)];
  storage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
```

### Vitest cases (must pass)

| Case | Expect |
| --- | --- |
| empty / whitespace body | `ok: false` |
| body longer than 500 | `ok: false` |
| valid body | `ok: true`, trimmed |
| `saveLetter` then `loadLetters` | newest first, same `id` / `starId` / `body` |
| corrupt JSON in storage | `loadLetters` returns `[]` |

Use an in-memory `Storage` fake in tests (do not touch real `localStorage` in Node).

---

## 7. UI Flow / State Machine

```
landing --[Begin]--> pick
pick --[Continue, star selected]--> write
write --[Release, valid]--> sending
sending --[animation end ~1.5s]--> success
success --[Send another]--> pick
success --[View my letters]--> list
list --[Write another]--> pick
list --[Back]--> landing   (optional)
```

### Client state (single script)

```ts
type AppState = {
  step: Step;
  starId: string | null;
  draft: string;
  lastLetter: CosmicLetter | null;
  error: string | null;
};
```

### DOM contract

Each step is a section with `data-step="<name>"` and `hidden` when inactive.

| Element | Selector / attribute | Role |
| --- | --- | --- |
| Step panels | `[data-step]` | Show/hide by `state.step` |
| Begin | `[data-action="begin"]` | → `pick` |
| Star radio | `input[name="star"]` | set `starId` |
| Continue | `[data-action="to-write"]` | require `starId` |
| Textarea | `#letter-body` | bind `draft` + live count |
| Char count | `#char-count` | `${draft.length} / 500` |
| Release | `[data-action="send"]` | validate → save → `sending` |
| Error / success live region | `#status` `aria-live="polite"` | messages |
| Send another | `[data-action="again"]` | reset draft, → `pick` |
| View letters | `[data-action="list"]` | → `list`, render list |
| Letter list root | `#letter-list` | filled from `loadLetters()` |

---

## 8. Screen Specs (copy + layout)

### 8.1 Landing

- Brand: **Cosmic Letter** (hero-level)
- Line: "Send an anonymous note to a star."
- CTA: **Begin**

### 8.2 Pick star

- Heading: "Choose a destination"
- Large selectable tiles (radio) — name + tagline
- CTA: **Continue** (disabled until selected)

### 8.3 Write

- Heading: "Write your letter"
- Sub: "No name. No return address."
- Textarea `maxlength="500"` + live count
- CTA: **Release to the stars**
- Show validation error in `#status` if invalid

### 8.4 Sending

- Same letter card with class `.is-sending`
- CSS: translateY up + fade + brief background pulse
- Duration: **1.5s**; if `prefers-reduced-motion: reduce`, skip to success immediately

### 8.5 Success

- "Your letter is traveling to **{star.name}**."
- Actions: **Send another** · **View my letters**

### 8.6 My letters

- Empty: "No letters yet. The cosmos is waiting."
- Item: star name · relative/local date · body truncated to ~80 chars
- Action: **Write another**

---

## 9. CSS Tokens

```css
:root {
  --bg-deep: #0a1208;
  --bg-mid: #142015;
  --lime: #84cc16;
  --lime-soft: #a3e635;
  --text: #f7fee7;
  --text-muted: #d9f99d;
  --danger: #fca5a5;
  --focus: #bef264;
  --font-display: "Fraunces", Georgia, serif;
  --font-body: "Source Sans 3", "Segoe UI", sans-serif;
  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 1.5rem;
  --space-4: 2.5rem;
  --radius: 0.75rem;
  --btn-min-h: 48px;
  --body-size: 1.125rem;   /* 18px */
  --h1-size: 2.5rem;       /* 40px */
}
```

### Layout rules

- Full-bleed dark gradient background (deep → mid), subtle star dots via CSS radial gradients (no image required).
- Single column, `max-width: 40rem`, centered, padding ≥ 1rem.
- Buttons ≥ 48px tall, lime fill / dark text for primary CTA.
- Visible `:focus-visible` ring using `--focus`.
- No card clutter on landing; picker tiles are interactive containers only.

### Motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

`.is-sending` keyframes: `opacity 1→0`, `transform translateY(0)→translateY(-40px) scale(0.96)`, ~1.5s.

---

## 10. Accessibility Checklist

- [ ] One `<main>`, headings in order (`h1` once)
- [ ] Every control has a visible label (or `aria-label`)
- [ ] Star options are real `<input type="radio">` + `<label>`
- [ ] `#status` has `aria-live="polite"` and `role="status"`
- [ ] Keyboard-only path through full flow
- [ ] Contrast: lime on dark meets AA for large text/UI
- [ ] Reduced motion skips send animation

---

## 11. Build Sequence (follow exactly)

### Hour 0:00–0:20 — Setup

```bash
npm create astro@latest . -- --template minimal --typescript strict --install --git false
npm i -D vitest
```

- Add `vitest.config.ts` (node env)
- Add fonts (Google Fonts link in `index.astro` or `@import` in CSS)
- Drop CSS tokens into `global.css`, import from `index.astro`

### Hour 0:20–1:00 — Data + tests

1. Write `types.ts`, `stars.ts`, `letters.ts`
2. Write `letters.test.ts` with Storage fake
3. Run `npx vitest run` until green

### Hour 1:00–1:50 — Picker + form UI

1. Markup all step sections in `index.astro` (or components)
2. Wire `landing` → `pick` → `write`
3. Live character count + Continue/Release disabled states

### Hour 1:50–2:30 — Send + success

1. On Release: `validateLetter` → `createLetter` → `saveLetter` → step `sending`
2. Toggle `.is-sending`, wait `animationend` (or timeout 1500ms)
3. Show success with star name from `getStarById`

### Hour 2:30–2:50 — Letter list

1. Render `#letter-list` from `loadLetters()`
2. Resolve star names via `getStarById`
3. Empty state copy

### Hour 2:50–3:00 — Polish

1. Focus rings, live region, mobile single column
2. Reduced-motion path
3. Manual pass: refresh page → letters still there

---

## 12. npm Scripts

```json
{
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run"
  }
}
```

---

## 13. Definition of Done

Matches PRD success criteria:

- [ ] Full flow works without docs
- [ ] Refresh keeps letters
- [ ] No author fields
- [ ] Mobile single column
- [ ] `npm test` green
- [ ] Basic a11y checklist above

---

## 14. Explicitly Do Not Build

- API routes / databases
- Auth
- Shared public feed
- Real star map / NASA APIs
- Share/export image
- PWA / service worker

---

## 15. Open Questions (resolved for MVP)

| Question | Answer |
| --- | --- |
| Multi-page or SPA steps? | SPA steps on one page |
| React/Vue island? | No — vanilla client script |
| UUID polyfill? | Use `crypto.randomUUID()` (modern browsers OK) |
| Date format in list? | `toLocaleDateString()` is enough |
| Edit/delete letters? | No — append-only for MVP |

---

**RFC owner:** Developer  
**Version:** 1.0 — build-ready
