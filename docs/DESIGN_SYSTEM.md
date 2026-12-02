# Design system

The visual rules the application follows today, with exact values taken from the code. Use it when building or changing UI so new work matches what exists.

Sources of truth:

- `src/styles/study.css`: shared `--study-*` tokens and the original components.
- `src/styles/study-components.css`: the later components.
- `src/index.css`: Tailwind setup and the shadcn theme variables used by `src/components/ui/`.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) (how styles are loaded and layered), [COMPONENTS.md](COMPONENTS.md) (component props and usage).

## Principles

- **Content first.** Neutral reading surfaces, restrained accents, no gradients, no decoration.
- **Quiet structure.** 1px borders and spacing separate things; shadows are almost absent.
- **One accent.** Blue marks links, active items and primary actions. Other hues carry a specific meaning (callout variant, correct, incorrect, chart series).
- **State is never colour alone.** Every state also has text, an icon, a shape or a position.
- **Stable layout.** Revealed content appears in normal flow, without height animation or automatic scrolling.
- **Tokens over literals.** Components read colours from custom properties.

## Colour

### Shared tokens

Defined on `:root` and `.dark` in `study.css`.

| Token | Use | Light | Dark |
|---|---|---|---|
| `--study-surface` | Page and component background | `#ffffff` | `#18181b` |
| `--study-canvas` | Recessed areas (stages, answer lists, empty media) | `#f4f4f5` | `#101012` |
| `--study-sidebar` | Sidebar background | `#fafafa` | `#141416` |
| `--study-heading` | Headings, strong text | `#09090b` | `#fafafa` |
| `--study-description` | Body text | `#3f3f46` | `#c4c4cc` |
| `--study-muted` | Captions, labels, secondary text | `#71717a` | `#a1a1aa` |
| `--study-border` | Default border, dividers, gridlines | `#e4e4e7` | `#303036` |
| `--study-button-border` | Borders of controls | `#d4d4d8` | `#45454d` |
| `--study-hover` | Hover background | `#f4f4f5` | `#27272a` |
| `--study-accent` | Links, active state, focus ring | `#1d4ed8` | `#bfdbfe` |
| `--study-accent-bg` | Accent surface (active nav, step markers, answers) | `#eff6ff` | `#192b45` |
| `--study-accent-border` | Border on accent surfaces | `#bfdbfe` | `#365985` |
| `--study-success` / `-bg` / `-border` | Correct | `#15803d` / `#f0fdf4` / `#86c79a` | `#86efac` / `#14291e` / `#3d8058` |
| `--study-error` / `-bg` / `-border` | Incorrect, errors | `#b91c1c` / `#fef2f2` / `#f0a5a5` | `#fca5a5` / `#351e22` / `#914e57` |
| `--study-code-bg` | Inline code background | `#f4f4f5` | `#27272a` |
| `--study-shadow` | Card shadow | `0 1px 2px rgb(0 0 0 / 2.5%)` | `none` |
| `--study-mono` | Monospace font stack | see Typography | |

### Component-scoped palettes

Declared on the component root and available only inside it.

**Callout** (`.study-callout[data-variant]`): accent / background / border.

| Variant | Light | Dark |
|---|---|---|
| note | `#1d4ed8` / `#f5f8ff` / `#dbe5f6` | `#93c5fd` / `#192333` / `#2c405d` |
| tip | `#15803d` / `#f3faf5` / `#d5eade` | `#86efac` / `#192820` / `#304739` |
| important | `#7c3aed` / `#f8f5ff` / `#e5dcf5` | `#c4b5fd` / `#251f32` / `#433553` |
| warning | `#a16207` / `#fffaf0` / `#f0e3c4` | `#fcd34d` / `#2b251a` / `#4b3e26` |
| mistake | `#b91c1c` / `#fff6f6` / `#f0d8d8` | `#fca5a5` / `#2d2023` / `#503338` |
| exam | `#0f766e` / `#f0faf9` / `#cee6e2` | `#5eead4` / `#172b2a` / `#2b4744` |

**Code** (`.study-code`, used by `CodeBlock` and `StudyCodeRunner`):

| Token | Light | Dark |
|---|---|---|
| `--code-surface` / `--code-toolbar` / `--code-terminal` | `#fafafa` / `#f4f4f5` / `#f7f8fa` | `#111113` / `#1c1c20` / `#0d1117` |
| `--code-foreground` / `--code-muted` / `--code-hover` | `#09090b` / `#71717a` / `#e4e4e7` | `#fafafa` / `#9696a1` / `#303036` |
| `--code-keyword` | `#9333ea` | `#c4a7ff` |
| `--code-type` (also the focus ring and Run button) | `#1d4ed8` | `#93c5fd` |
| `--code-function` | `#0e7490` | `#67e8f9` |
| `--code-string` | `#15803d` | `#86efac` |
| `--code-number` | `#b45309` | `#fdba74` |
| `--code-comment` | `#71717a` | `#9696a1` |

**Practice** (`.study-quiz`, shared by quiz, fill-blank, matching, reorder):

| Token | Light | Dark |
|---|---|---|
| `--quiz-primary` / `-hover` / `-text` | `#2563eb` / `#1d4ed8` / `#ffffff` | `#93b8ff` / `#bfdbfe` / `#101827` |
| `--quiz-selected` | `#eff6ff` | `#192b45` |
| `--quiz-correct` / `-bg` / `-border` | same values as `--study-success*` | |
| `--quiz-incorrect` / `-bg` / `-border` | same values as `--study-error*` | |
| `--quiz-control-border`, `--quiz-muted`, `--quiz-hover` | `#d4d4d8`, `#71717a`, `#fafafa` | `#45454d`, `#a1a1aa`, `#202024` |

**Chart** (`.study-chart`): four categorical series, used in this fixed order.

| Token | Light | Dark |
|---|---|---|
| `--study-chart-1` | `#257de0` | `#338ced` |
| `--study-chart-2` | `#f47230` | `#e76624` |
| `--study-chart-3` | `#00b894` | `#00a888` |
| `--study-chart-4` | `#f2a600` | `#d28e05` |

Series 2–4 are below 3:1 against the light surface, so charts always pair colour with a marker shape or hatch and provide a data table.

### shadcn variables

`index.css` defines the neutral shadcn theme (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`, `--popover`, …) in `oklch`, with `--radius: 0.625rem`. Only `src/components/ui/` reads them. Study components restyle primitives with `--study-*` tokens; do not use shadcn colour variables in study components.

### Measured contrast

| Pair | Light | Dark |
|---|---|---|
| Heading on surface | 19.9 | 17.0 |
| Description on surface | 10.4 | 10.2 |
| Muted on surface | 4.8 | 6.9 |
| Muted on canvas | **4.4** | 7.4 |
| Accent on surface / accent-bg | 6.7 / 6.2 | 12.5 / 10.0 |
| Success on success-bg | 4.8 | 11.0 |
| Error on error-bg | 5.9 | 8.1 |

Do not put `--study-muted` text on `--study-canvas` in light mode; use `--study-description` there.

## Light and dark mode

- Dark mode is the `.dark` class on `<html>`. `App.tsx` sets it and also sets `color-scheme`.
- Tailwind's `dark:` variant is bound to that class (`@custom-variant dark (&:is(.dark *))`).
- Every token above has a value for both themes. Components use tokens and contain no theme logic.
- Images are not recoloured. Image files carry their own background; authored SVG diagrams use tokens so they follow the theme.

## Typography

**Fonts**

- Sans: `'Geist Variable', sans-serif`, bundled through `@fontsource-variable/geist`.
- Mono (`--study-mono`): `"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace`.
- Math: KaTeX's own fonts, bundled.

**Scale**

| Role | Size | Weight | Line height | Notes |
|---|---|---|---|---|
| Page title (H1, `PageHeader`) | 26px, 30px from 768px | 700 | tight (1.25) | letter-spacing −0.8px |
| H2 | 18px, 20px from 768px | 700 | 1.4 | letter-spacing −0.35px |
| H3 | 16px | 650 | 1.4 | |
| H4 | 15px | 600 | 1.4 | |
| H5 | 14px | 600 | 1.4 | |
| H6 | 13px | 600 | 1.4 | uppercase, 0.4px, description colour |
| Body | 15px | 400 | 1.75 | |
| Compact body (tables, options, rows) | 14px | 400 | 1.6 | |
| Question text | 16px (15px below 768px) | 600 | 1.6 | |
| Caption, hint | 12–13px | 400 | 1.6 | muted colour |
| Section label | 11px | 700 | 1.5 | uppercase, 0.6px |
| Control text | 13px (12px in code toolbars) | 600 | 1.4 | |
| Inline code | 0.87em | 500 | inherit | 12px inside tables |
| Code block | 13px | 400 | 1.5 | line numbers 11px, `tab-size: 4` |
| Text inputs | 16px | 400 | 1.5 | avoids focus zoom on iOS |

Small-screen reductions that exist: callout body 14px below 640px; accordion question 14px below 640px; quiz explanation 14px below 768px; table cells 13px at 640px and below.

Long words and tokens wrap (`overflow-wrap: anywhere`); headings wrap normally.

## Spacing and layout

**Page**

- Sticky header 56px. Sidebar 260px from 1024px; below that it is a sheet, `min(280px, 90vw)` wide.
- Content padding: 16px × 24px; from 768px 24px × 32px; from 1024px 32px horizontally.
- Reading column: max 800px, centred.

**Vertical rhythm**

| Between | Gap |
|---|---|
| Sections of a lesson | 24px (`space-y-6`); 32px on showcase pages |
| A heading and its content, related blocks | 12–16px (`space-y-3`, `space-y-4`) |
| Blocks inside a component body (`.study-flow`, callout) | 12px |
| Blocks inside an accordion answer | 14px |
| List items | 8px (4px nested) |
| Stacked options, rows | 8px |

Component roots carry no margin; the parent sets spacing.

**Padding**

| Container | Mobile | From 768px |
|---|---|---|
| `StudyCard` | 20px | 24px |
| Quiz, fill-blank, matching, reorder | 16px | 24px |
| Example, flashcard, checklist, animation | 16px | 20px × 24px |
| Callout | 12px below 640px | 16px |
| Accordion header / body | 12px / 14px below 640px | 15px 16px / 20px |
| Table cells | 10px 12px at 640px and below | 12px 16px |
| Figure, chart frame | 16px / 12px | same |

Common gaps inside components: 12px (default), 8px, 6px.

## Borders, radii, shadows

- Borders are `1px solid`. Default colour `--study-border`; controls use `--study-button-border`.
- Emphasis edge: callouts and the example answer use a 3px accent on the inline-start side; an open flashcard answer uses an inset 3px accent.

| Radius | Used for |
|---|---|
| 10px | Top-level containers: card, code block, quiz, figure, chart, example, flashcard, checklist, video |
| 8px | Nested or medium blocks: accordion, callout, table, popover, answer box, stage |
| 7px | Controls: buttons, inputs, selects, options, rows |
| 6px | Small controls and tooltips in code and chart areas |
| 4px | Inline code |
| 999px | Step markers, timeline dots, progress bar |

Shadows are minimal: `--study-shadow` on `StudyCard` (light only), `0 4px 16px rgb(0 0 0 / 14%)` on the term popover, `0 2px 8px rgb(0 0 0 / 14%)` on the chart tooltip. Nothing else is elevated.

## Responsive behaviour

Tailwind's default breakpoints are used: `sm` 640px, `md` 768px, `lg` 1024px.

| Width | Behaviour |
|---|---|
| Below 640px | Compact padding and type in callouts, accordions and tables; accordion action label shortens ("Reveal" / "Hide"); action buttons span the full width |
| 640px and up | Action buttons size to their content |
| 768px and up | Larger container padding; H1 and H2 step up |
| 1024px and up | Persistent sidebar replaces the navigation sheet |
| 360px and below | Quiz options wrap their status label |

Rules:

- The page never scrolls sideways. Wide tables, code, equations, diagrams and tab lists scroll inside their own region, which becomes focusable and labelled when it overflows.
- Media keeps its aspect ratio (`aspect-ratio`, `height: auto`) and reserves space.
- Charts redraw at the measured width so labels stay 11–12px.
- `@media (pointer: coarse)`: compact controls (code runner buttons, "View larger") grow to 44px, and the code editor uses 16px text.

## States and interaction

| State | Treatment |
|---|---|
| Hover | Background `--study-hover` (or the component's own hover token) |
| Focus (keyboard) | `outline: 2px solid` accent, offset 2px; offset −2px inside clipped containers |
| Selected (not yet checked) | Accent surface and accent border |
| Active navigation / tab | Accent text, weight 600, accent surface or 2px underline |
| Open | Label switches ("Show …" / "Hide …"); chevron rotates 180° |
| Disabled | Opacity 0.45–0.6, `cursor: not-allowed`, native `disabled` |
| Correct | Success background, border and text, check icon, the word "Correct" |
| Incorrect | Error background, border and text, cross icon, the word "Incorrect" |
| Locked after checking | Inputs read-only or disabled until "Try again" |
| Unavailable media or feature | Icon, bold title, one plain sentence |
| Authoring error | Dashed error border on error surface, warning icon, message |

Practice pattern, shared by every practice component: the learner answers → presses an explicit check button (disabled until an answer exists) → sees result, correct answer and explanation → may press "Try again", which resets the item. No timers, sounds or celebration effects.

Reveal pattern: the control stays where it is and content appears below it in normal flow. Controls are native buttons with a text label.

Minimum target size is 44px for primary controls and list rows (48px quiz options, 62px accordion headers).

## Icons

- Library: `lucide-react`. No other icon source.
- Sizes: 16px (`size-4`) in buttons and status lines; 14px (`size-3.5`) in compact toolbars; 18px for the result line; 20px (`size-5`) in the header and fallbacks; callout icons 19px (17px below 640px) with stroke 1.8.
- Icons are decorative: add `aria-hidden="true"` and keep a visible text label. An icon-only button needs an `aria-label`.
- Icons inherit `currentColor`.

| Meaning | Icon |
|---|---|
| Correct / incorrect | `CircleCheck` / `CircleX` |
| Check answer | `ArrowRight` |
| Try again, reset, restart, show question | `RotateCcw` |
| Expand / collapse | `ChevronDown` (rotates) |
| Reveal | `Eye` |
| Move up / down | `ArrowUp` / `ArrowDown` |
| Previous / next step | `ChevronLeft` / `ChevronRight` |
| Play / pause / stop | `Play` / `Pause` / `Square` |
| Larger view | `Maximize2` |
| Opens in new tab | `ExternalLink` |
| Copy / copied | `Copy` / `Check` |
| Code / output | `Code2` / `Terminal` |
| Missing image / video | `ImageOff` / `VideoOff` |
| Authoring error, warning | `TriangleAlert` |
| Callouts | `Info`, `Lightbulb`, `Star`, `TriangleAlert`, `CircleX`, `GraduationCap` |

## Accessibility requirements

- Text contrast at least 4.5:1; graphics and control boundaries at least 3:1, or paired with a second cue.
- Every control is a native element with an accessible name and a visible focus style.
- Meaning never depends on colour, hover or pointer alone.
- Images need `alt`; diagrams need a text label and, where useful, a longer description; charts need a data table.
- Live regions only for feedback that follows a user action.
- Headings follow document order; the page has one `h1` (from `PageHeader`).
- Scrollable regions are keyboard focusable and labelled.
- Honour `prefers-reduced-motion`.

## Motion

Motion is rare and never required to understand content.

| Where | What |
|---|---|
| Accordion chevron | `transform 180ms ease` |
| Accordion panel | Height animation from the shadcn primitive (about 200ms) |
| Dialog, popover, navigation sheet | Short fade/zoom or slide from the shadcn primitives (100–200ms) |
| shadcn `Button` | `transition-all`, 1px press offset |
| `StudyAnimation` | Frame changes are instant; playback only when the learner presses Play |

- Quiz and practice feedback appears without animation.
- Under `prefers-reduced-motion: reduce`: accordion transitions are effectively removed, the figure dialog and term popover do not animate, and `StudyAnimation` offers no automatic playback.
- Nothing plays, loops or scrolls by itself.

## Academic content patterns

| Content | Presentation |
|---|---|
| Definition, concept, summary | Card: bordered surface, title, body |
| Note, tip, warning | Callout: tinted surface, 3px coloured edge, icon and title |
| Procedure | Numbered circular markers joined by a 1px connector |
| Worked example | "EXAMPLE n" kicker, labelled sections (Problem, Given, Solution), answer in an accent box |
| Code | Toolbar (language or file name, actions), source with line numbers, optional output panel |
| Math | Centred display equation with a right-aligned number; inline math in the sentence |
| Figure, chart, video | Bordered frame, caption below in muted 13px ("Figure n." in bold) |
| Question | "QUESTION 01" label, 16px semibold prompt, controls, feedback under a divider |
| Sequence in time | Dots on a vertical 1px line, date label above each title |
| Glossary term | Dotted accent underline in running text |

Section labels ("ANSWER", "PROBLEM", "QUESTION 01") share one style: 11px, bold, uppercase, muted.

## Creating a new component

1. Start from an existing pattern above. Reuse `.study-flow` for body content and the `.study-quiz*` classes (through `shared-parts.tsx`) for practice items.
2. Use shared tokens. Add a component-scoped variable only for a value no shared token covers, and give it a dark value.
3. Pick the radius by role (10 / 8 / 7 / 4px), a 1px border, and no shadow.
4. Use the type scale; do not introduce new sizes or weights.
5. Set no margin on the root. Use 16px padding on mobile and 20–24px from 768px for bordered containers.
6. Style `:hover`, `:focus-visible` and `:disabled` for every control, and give state a non-colour cue.
7. Keep content in normal flow; no height animation, no automatic scrolling.
8. Check at 320px and at desktop width, in both themes, with a long word, long text and nested content.

## Known inconsistencies

Observed in the current code and left as they are. New work should follow the rules above rather than copy these.

1. **Duplicate tokens.** `index.css` also defines `--study-surface`, `--study-heading`, `--study-description`, `--study-border`, `--study-canvas` and `--study-shadow`, some with older values (heading `#18181b`, description `#52525b` / `#b4b4bd`). `study.css` loads later and wins.
2. **Repeated literals.** The table, list, accordion and quiz blocks restate shared values as literals (`#71717a`, `#1d4ed8`, `#d4d4d8`, and their dark values) instead of referencing `--study-muted`, `--study-accent` and `--study-button-border`.
3. **Two primary blues.** `--quiz-primary` is `#2563eb` / `#93b8ff`, while `--study-accent` is `#1d4ed8` / `#bfdbfe`. Dark `--code-type` and the dark note callout use a third value, `#93c5fd`.
4. **Focus ring colour varies** with those tokens (accent, quiz primary, code type).
5. **Monospace stack.** The font list is written out seven times in `study.css` although `--study-mono` exists. "JetBrains Mono" is named first but is not bundled, so the system monospace is normally used.
6. **Breakpoint edges.** Some rules use `max-width: 639px`, others `640px`; some components compact below 640px and others below 768px.
7. **Card title weight.** `StudyCard` titles are 600 at the H2 size; `StudyHeading` and `StudyList` titles at that size are 700.
8. **Container padding.** `StudyCard` uses 20px / 24px, practice items 16px / 24px, later containers 16px / 20px × 24px.
9. **Control radius.** Study controls use 7px (6px in code areas); shadcn primitives derive radii from `--radius: 0.625rem`.
10. **Target size.** The shadcn `Button` defaults to 32px (28px for `sm`), used by "Copy" and by buttons on demo pages; code runner and "View larger" buttons are 34–36px except on coarse pointers.
11. **Literal colour.** The video element background is `#000000`, not a token.
