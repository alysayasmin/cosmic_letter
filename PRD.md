# PRD: Cosmic Letter

**Project:** Send an anonymous letter to a star  
**Scope:** 3-hour build  
**Stack:** Astro + TypeScript, vanilla CSS, no backend  
**Theme:** Lime green, accessible, big text & buttons  

---

## 1. Problem

People want a small, poetic moment — write a thought, wish, or message and "release" it to the cosmos without signing their name. No accounts, no server, no friction.

## 2. Goal

A single-page web app where a user picks a star, writes an anonymous letter, sends it with a satisfying visual moment, and can optionally see letters they've sent on this device.

## 3. Non-Goals (out of scope for 3 hours)

- User accounts or authentication
- Real backend / database / API
- Sharing letters with other users
- Real astronomy data or live star maps
- Email, social, or export features
- Mobile app or PWA



## 4. User Stories


| #   | Story                                                                                                  | Priority |
| --- | ------------------------------------------------------------------------------------------------------ | -------- |
| 1   | As a visitor, I can pick a star from a short preset list so my letter has a destination.               | Must     |
| 2   | As a visitor, I can write an anonymous letter (plain text, character limit).                           | Must     |
| 3   | As a visitor, I can send the letter and see a clear confirmation that it was "released to the cosmos." | Must     |
| 4   | As a visitor, I can view letters I've sent on this browser (local only).                               | Should   |
| 5   | As a visitor, I can use the app with keyboard and screen readers (labels, focus, contrast).            | Must     |




## 5. Core Flow

```
Landing → Pick a star → Write letter → Send → Success animation → (optional) View my letters
```

1. **Landing** — Title, one-line explanation, "Begin" button.
2. **Choose star** — 5–8 preset stars/galaxies (name + short blurb). One selection required.
3. **Write letter** — Textarea, live character count (e.g. max 500 chars). No name field.
4. **Send** — Validate star + non-empty letter. Play send animation. Save to `localStorage`.
5. **Success** — Message like "Your letter is traveling to [Star Name]." Actions: Send another / View my letters.
6. **My letters** — Simple list: star name, date, truncated body. Read-only.



## 6. Functional Requirements



### 6.1 Star catalog (static data)

- Hardcoded list in TypeScript, e.g.:

  | id        | name             | tagline                                 |
  | --------- | ---------------- | --------------------------------------- |
  | sirius    | Sirius           | The brightest star in Earth's night sky |
  | andromeda | Andromeda Galaxy | A neighbor 2.5 million light-years away |
  | …         | …                | …                                       |

- Minimum 5 entries; used for picker UI and stored with each letter.



### 6.2 Letter rules

- Max length: **500 characters** (configurable constant).
- Trim whitespace; reject empty send.
- **Anonymous by design** — no author field anywhere.



### 6.3 Persistence

- `localStorage` key, e.g. `cosmic-letters`.
- Shape:
  ```ts
  type CosmicLetter = {
    id: string;        // crypto.randomUUID() or timestamp-based
    starId: string;
    body: string;
    sentAt: string;    // ISO 8601
  };
  ```
- Append on send; list sorted newest first.



### 6.4 Send animation (keep simple)

- CSS-only: fade/zoom letter card upward with a short starfield pulse.
- Target: **≤ 2 seconds**, skippable via reduced-motion (`prefers-reduced-motion`).



## 7. UI / UX



### Visual

- **Lime green** primary (`#84cc16` range) on dark space background.
- Large readable type (body ≥ 18px, headings ≥ 32px).
- Big tap targets (buttons ≥ 48px height).
- Star picker: radio cards or large selectable tiles.



### Accessibility

- Semantic HTML: `main`, `label`, `button`, `textarea`.
- Visible focus rings; logical tab order.
- `aria-live="polite"` on success/error messages.
- Color contrast WCAG AA minimum.
- Respect `prefers-reduced-motion`.



### Copy (tone)

- Gentle, cosmic, anonymous — e.g. "Release to the stars", not "Submit form".



## 8. Technical Architecture

```
src/
  pages/
    index.astro          # single page, all steps OR minimal routes
  components/
    StarPicker.astro
    LetterForm.astro
    SendAnimation.astro
    LetterList.astro
  lib/
    stars.ts             # static catalog + lookup
    letters.ts           # validate, save, load (localStorage)
    types.ts
  styles/
    global.css
  tests/
    letters.test.ts      # Vitest — core logic only
```

- **No backend.** All logic testable without DOM where possible (`validateLetter`, `saveLetter`, `loadLetters`).
- Astro islands only if needed for client interactivity; prefer minimal JS.



## 9. 3-Hour Time Budget


| Block              | Time   | Deliverable                                    |
| ------------------ | ------ | ---------------------------------------------- |
| Setup              | 20 min | Astro project, global CSS, lime theme          |
| Data + logic       | 40 min | `stars.ts`, `letters.ts`, types, Vitest tests  |
| UI — picker + form | 50 min | Star picker, textarea, validation messages     |
| Send flow          | 40 min | Animation + success state + localStorage write |
| My letters         | 20 min | List view from localStorage                    |
| Polish + a11y      | 10 min | Focus, reduced motion, responsive pass         |


**Total: ~3 hours**

## 10. Success Criteria

- [ ] User can complete full flow without instructions.
- [ ] Letter persists after page refresh (same browser).
- [ ] No name/email fields; truly anonymous.
- [ ] Works on mobile width (single column).
- [ ] Vitest tests pass for letter validation and storage helpers.
- [ ] Lighthouse accessibility score ≥ 90 (manual spot-check acceptable for 3h scope).



## 11. Future Ideas (post-MVP)

- Random star assignment instead of picker
- Particle / canvas starfield background
- "Letter to the void" with no star chosen
- Export as shareable image card

---

**Owner:** Developer  
**Version:** 0.1 — 3-hour MVP