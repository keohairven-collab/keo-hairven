# KEO Muse — UI/UX upgrade

## Release
v0.20.3 — November 4, 2026

## Scope
- Refined Muse's editorial welcome with four guided shopping pathways and distinct desktop/mobile compositions.
- Added persistent human WhatsApp handoff, contextual follow-up chips, clear product labels and duplicate-name guidance.
- Preserved reply cancellation, retry, saved-answer disclosure, moderation, and existing `/api/chat` contract.
- Retained all v0.20.2 Firestore caption/publishing and automatic Reference/SKU fixes.

## UI validation

- Desktop layout checked at 1440×900; mobile layout checked at 375×812 and 320×620 with the project CSS in Chromium.
- The assistant shell remained inside the viewport; header, composer, and contact footer stayed visible.
- Welcome choices can scroll on very short screens without clipping input or footer.
- TS/TSX syntax, CSS parsing, and dependency-free existing tests checked.

## Before production deployment

1. Run `npm install` (Zara) or `npm ci` (KEO) in a supported Node environment.
2. Run `npm run typecheck`, `npm test` and `npm run build`.
3. Locally verify opening, closing, keyboard Escape, focus restore and outside click on phone and desktop.
4. Send a successful prompt, verify saved/AI labels and real product cards.
5. Verify a slow network request, Stop, Retry and New conversation (no stale replies after clearing).
6. Confirm WhatsApp URL and Privacy link point to the intended business.
7. Verify modal doesn't cover sticky product enquiry controls or cause horizontal scrolling.
8. Check AI assistant enabled/disabled from admin and mobile keyboard/safe-area behavior.

**Important:** Browser layout checks used a static markup shell with the production CSS, not the full running Next.js app. Live Firebase/AI response accuracy is not certified by these checks.
