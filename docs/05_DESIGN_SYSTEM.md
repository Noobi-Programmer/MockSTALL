# Design system

## Design direction

MockSTALL is a **calm production learning interface**: clear enough for a first-time learner, structured enough for repeat practice, and polished without imitating a generic dashboard. The signature element is the **road-sign learning card**: a high-contrast SVG sign paired with plain-language meaning and a short rule explanation.

Glass effects are reserved for transient overlays and media zoom dialogs. They must never reduce contrast or obscure core controls.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#13211C` | Primary text, dark surfaces |
| `road-green` | `#166534` | Success, primary action |
| `signal-amber` | `#B45309` | Caution and timed-test emphasis |
| `signal-red` | `#B91C1C` | Errors and incorrect responses |
| `sky` | `#0E7490` | Informational UI and links |
| `paper` | `#F8FAF8` | Light background |
| `mist` | `#E7EFEA` | Subtle surfaces and borders |

Dark mode uses semantic equivalents rather than inverting individual colors. Text contrast must meet WCAG 2.2 AA: 4.5:1 for normal text and 3:1 for large text and controls.

## Typography and spacing

- **UI/body:** Inter, system-ui fallback; 16px minimum body size and 1.5 minimum line-height.
- **Display:** Manrope for page and section titles, used sparingly.
- **Data/timer:** JetBrains Mono only where scanning numbers benefits.
- **Scale:** 4px base; standard gaps 8, 12, 16, 24, 32, 48, 64.
- **Reading width:** 65-75 characters for explanation content.

## Layout

Mobile is the primary layout. Main content has 16px side padding on phones, 24px on tablets, and a 72rem maximum content width on desktop. A mock-test question is single-column at every breakpoint; secondary material moves below it instead of competing beside the answer choices.

## Components and states

Use shadcn/ui primitives beneath project components. Every interactive component has default, hover, focus-visible, disabled, loading, selected, and error states where applicable. Loading skeletons match the geometry of the final UI; blank panels are not acceptable.

| Component | Behaviour |
| --- | --- |
| Button | One clear primary action per view; touch target at least 44 by 44px |
| Question card | Announces question number and progress; preserves selection before submit |
| Answer option | Native radio semantics, entire row clickable, feedback not colour-only |
| Sign viewer | SVG with descriptive text alternative, zoom dialog, keyboard escape path |
| Progress | Textual count alongside visual bar |
| Toast | `aria-live` status, never sole carrier of essential information |
| Dialog | Focus trap, labelled title, return focus to invoking control |

## Motion

Motion supports orientation: answer feedback, progress updates, and panel transitions. Use 150-220ms opacity/transform transitions; never animate layout properties. Respect `prefers-reduced-motion` by reducing all non-essential animation to instant state changes. Timers never depend on animation to convey time.

## Icons and assets

Use Lucide icons only as supporting cues, always with text or an accessible label. Traffic signs are optimized SVGs with an accessible name and visible caption. Preserve source and licence metadata for every asset; no raster replacement when an SVG exists.

## Accessibility checklist

- Semantic landmarks and a skip-to-content link.
- Logical tab sequence and visible focus ring in both themes.
- No colour-only result or status communication.
- Errors identified in text and linked to the relevant control.
- Support 200% zoom, narrow screens, touch, keyboard, and screen readers.
- Use plain English; localised copy is reviewed, not machine-published.
