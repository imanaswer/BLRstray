# Design

## Theme

Zine / field-guide: warm paper surface with SVG grain, hard 2px ink borders, offset block shadows (no blur), a single loud orange accent. Flat, printed, tactile. Identity inherited from SF RATS, made Bangalore's own via the stray-dog mascot.

## Color

| Token | Value | Role |
|---|---|---|
| `--paper` | `#f4efe6` | body + surface (deliberate identity choice, kept) |
| `--ink` | `#181614` | text, borders, shadows |
| `--accent` | `#e8590c` | primary actions, selected states, pins |
| `--accent-deep` | `#c44a08` | accent hover/active |

Rule: text on `--accent` is `--ink` (white on this orange fails AA at label sizes). Accent is for action/selection, never decoration.

## Typography

- **Display**: Archivo Black — wordmark, page headings, stamp number, event titles. Uppercase, tight but ≥ -0.03em.
- **Body/UI**: Space Mono 400/700 — labels, body, data, buttons. Letterspaced caps for UI labels (0.08–0.15em).
- Fixed rem scale, ratio ~1.2. No fluid clamp headings in app UI.

## Components

- **.btn** — 2px ink border, paper bg; `.btn-accent` = accent bg + ink text + 3px offset ink shadow; hover lifts (translate -1px, shadow grows), active presses (translate +1px, shadow shrinks). 150–200ms ease-out.
- **Pins** — 44px accent circles, ink border, emoji glyph, count badge; hover scales 1.08.
- **Stamp** — paper box, ink border, offset shadow, -2° rotation; number in display face.
- **Panel / bottom sheet** — slides in 200ms ease-out-quart (fade-only under reduced motion); dashed ink dividers between cards.
- **Focus** — 2px accent outline, 2px offset, on :focus-visible everywhere.

## Motion

150–250ms, ease-out (cubic-bezier(0.22,1,0.36,1)). Motion conveys state only: panel entrance, button press, pin hover. Full `prefers-reduced-motion` fallbacks. No page-load choreography.
