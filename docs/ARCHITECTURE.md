# Architecture

How this application is put together, and how to extend it without breaking its conventions. Everything here describes what exists in the repository today unless it appears under [Proposed improvements](#proposed-improvements).

Related documentation:

- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): tokens, typography, spacing, states and visual rules.
- [COMPONENTS.md](COMPONENTS.md): every component, its props and usage.
- [README.md](../README.md): setup and scripts.

## Purpose and scope

A client-side learning platform: a course shell (header, sidebar, lesson pages) and a library of reusable study components for explanations, visuals and practice. The sample course is C programming; the components are subject-independent.

In scope today:

- Reading lessons and using practice activities in the browser.
- A component showcase that demonstrates every component.

Not present: backend, database, accounts, saved progress, analytics, content management, real code execution.

## Technology stack

| Area | Choice |
|---|---|
| UI | React 19, TypeScript |
| Build | Vite 8 (`@vitejs/plugin-react`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), plain CSS with custom properties |
| Primitives | shadcn/ui in the `base-nova` style, built on Base UI (`@base-ui/react`), not Radix |
| Icons | `lucide-react` |
| Class merging | `cn` package, re-exported from `src/lib/utils.ts` |
| Syntax highlighting | `highlight.js` (common language set) |
| Math | `katex` |
| Tests | Vitest, jsdom, Testing Library |
| Lint | ESLint with `typescript-eslint`, `react-hooks`, `react-refresh` |

Exact versions are in `package.json`. The package manager is npm (`package-lock.json`).

## Directory structure

```
index.html                 Single HTML entry
src/
  main.tsx                 Mounts <App />, imports global styles
  App.tsx                  Course data, theme, routing, page composition
  index.css                Tailwind, shadcn theme variables, base layer
  styles/
    study.css              Study tokens + styles of the original components
    study-components.css   Styles of the later components (imported by study.css)
  components/
    ui/                    shadcn primitives (generated; edit sparingly)
    layout/                AppShell, CourseSidebar, PageHeader, LessonNavigation
    learning/              Study components, shared helpers, tests
  demo/                    Showcase pages and authored demo diagrams
  assets/demo/             Demo media (SVG image, MP4 clip, WebVTT subtitles)
  lib/utils.ts             cn()
  test/setup.ts            Vitest setup (cleanup, jsdom stubs)
docs/                      Documentation
public/                    Static files copied as-is
```

Path alias: `@/` resolves to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## Layers and dependency direction

```
App.tsx, demo/  →  components/layout, components/learning  →  components/ui  →  Base UI
```

- `ui/` knows nothing about study concepts. Files there come from the shadcn CLI.
- `layout/` and `learning/` wrap `ui/` primitives and native HTML, and own all study-specific styling.
- `App.tsx` and `demo/` hold content and compose components. Components never import from them.
- One deliberate cross-link: `learning/study-link.tsx` wraps `layout/study-link.tsx`, so content links and navigation links share one anchor implementation.

Each of `layout/` and `learning/` has a barrel `index.ts`. Outside code imports from the barrel; files inside a folder import siblings directly to avoid circular imports.

## Component organization

Conventions (all followed by the existing code):

- One component per kebab-case file, PascalCase export, exported prop types.
- Educational content is passed as `ReactNode`. Values that are compared or parsed are primitives (IDs, accepted answers, LaTeX).
- Components are independent: several instances can share a page and nest inside each other.
- Interactive components support uncontrolled use by default and a controlled mode where useful (`open`, `value`, `revealed`, `checkedIds`). Callbacks fire only on user action, never on mount.
- Shared internals in `learning/`, not exported from the barrel:
  - `authoring.ts`: ID validation, URL allowlist, deterministic shuffle, development warnings.
  - `hooks.ts`: overflow detection, element width, reduced-motion preference.
  - `shared-parts.tsx`: authoring-error notice and the question number, check/retry button and feedback block used by practice components.
  - `chart-scale.ts`: pure axis-scale maths for `StudyChart`.
- Composition over configuration: larger components reuse smaller ones (`StudyExample`, `StudyVideo` and `StudyChart` use `StudyAccordion`; `StudyChart` uses `StudyTable`).

## Routing and navigation

There is no router library. `App.tsx` implements hash routing:

- The current page ID is `window.location.hash` without `#`. Unknown or empty hashes fall back to the `formatted` lesson.
- A `hashchange` listener updates the page, scrolls to the top and moves focus to `#main-content`.
- Page IDs: `overview`, each lesson's `id`, and each showcase page's `id` (`showcase-*`).
- Previous / next links walk one ordered list: lessons, then showcase pages.

Layout components accept an optional `navigate(href)` prop. It is unused today; it exists so a client-side router can be plugged in without changing those components.

## State management

- No global store and no React context for app state.
- `App.tsx` owns two pieces of app state: `theme` and `page`.
- Everything else is local `useState` inside the component that needs it.
- The only persistence is the theme, saved to `localStorage["study-theme"]`. Learner answers are never stored.

## Data flow and content

- There is no network data. All content is authored in TypeScript/JSX and bundled.
- `App.tsx` defines `lessons` (sample lesson metadata), `showcasePages`, and `course` (units and topics for the sidebar). Lesson bodies are JSX blocks in `App.tsx`, selected by lesson ID.
- Showcase page bodies live in `src/demo/`, one component per page.
- Data flows one way: content → props → components. Results flow back only through optional callbacks (`onSubmit`, `onCheckedChange`, and similar).
- The "Component showcase" unit is demo material, not part of the sample syllabus.

## Styling and theming

Three stylesheets, loaded in this order by `main.tsx`:

1. `index.css`: Tailwind, `tw-animate-css`, shadcn variables, base layer.
2. `styles/study.css`: `--study-*` tokens on `:root` and `.dark`, then styles for the original components. Its first line imports `study-components.css`.

Rules that matter when writing styles:

- Components combine Tailwind utilities with `study-*` classes. Colours come from tokens, never literals in components.
- `study.css` and `study-components.css` are **unlayered**, so they override Tailwind utilities on the same element. Component roots therefore set no margin; pages space them with utilities such as `space-y-4`.
- Component-specific variables are scoped to the component root (for example `.study-quiz`, `.study-code`, `.study-chart`).
- Dark mode is the `.dark` class on `<html>`, toggled in `App.tsx`. The initial theme is the saved value, else the system preference. Components hold no theme state.
- `html, body { overflow-anchor: none }` in `study.css` stops scroll jumps when content is revealed. Do not remove it.

Responsive approach:

- Mobile first. The document is the only vertical scroll container.
- Sticky 56px header. The sidebar is fixed at 260px from the `lg` breakpoint and a slide-in sheet below it. Lesson content sits in a centred column of at most 800px.
- Wide content (tables, code, equations, diagrams, tab lists) scrolls inside its own region, never the page.
- `StudyChart` measures its container and draws at real pixel size so text stays readable.

Exact tokens, type sizes, spacing and breakpoints are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## Security

- **HTML injection**: content is rendered by React. `dangerouslySetInnerHTML` is used in exactly two places, both with library-generated markup: `CodeBlock` (highlight.js output) and `StudyFormula` (KaTeX output with `trust: false`).
- **URLs**: `isSafeUrl` allowlists schemes for links (`http`, `https`, `mailto`, `tel`, relative) and media (`http`, `https`, `blob`, media `data:`). Anything else is not rendered as a link or media source.
- **Embeds**: `StudyVideo` builds iframe addresses only for allowlisted providers from a validated ID, and loads them only after the learner asks.
- **Code execution**: `StudyCodeRunner` never evaluates code. It calls a host-supplied adapter; without one, Run is disabled. Requirements for an adapter are in [COMPONENTS.md](COMPONENTS.md#studycoderunner).
- **Privacy**: no network requests, tracking or identity collection. No secrets or environment variables are required.
- Practice answers are checked client-side and are visible in the bundle. They are not suitable for graded assessment.

## Accessibility

- Semantic HTML first: native headings, lists, buttons, inputs, `figure`, `blockquote`, `time`, `progress`.
- Dialog, popover, tabs and accordion behaviour (focus management, Escape, roving focus) comes from Base UI.
- Visible focus styles on every control; targets are about 44px where space allows.
- State is never shown by colour alone: feedback has text and icons, chart series have shapes or hatches.
- Live regions (`role="status"`, `aria-live="polite"`) are used only for feedback after a user action.
- Skip link to `#main-content`; focus moves there on navigation.
- `prefers-reduced-motion` disables animation playback and accordion transitions.

No automated accessibility audit runs in this repository, and no WCAG conformance is claimed.

## Performance

- The app builds into a single JavaScript bundle (about 940 kB, 300 kB gzipped) with no code splitting. `highlight.js` and `katex` are the largest contributors.
- KaTeX fonts are emitted as separate files and fetched only when a formula needs them.
- Figures lazy-load images and reserve their dimensions; videos use `preload="metadata"`.
- No animation runs unless the learner starts it.

## Error handling

- **Authoring errors** (duplicate or empty IDs, invalid options, unsupported URLs): the component renders a local notice or a safe fallback and logs with `console.error` in development. The rest of the page keeps working.
- **Exception**: `StudyQuiz` throws on invalid configuration. This is its original behaviour.
- **Runtime failures**: broken images and videos show a text fallback; invalid LaTeX shows its source and the parser message; a failed or cancelled code run shows a status line.
- There is no React error boundary. An uncaught render error (including the `StudyQuiz` throw) unmounts the app.

## Testing

- Unit and component tests run with `npm test` (Vitest, jsdom). Tests live in `src/components/learning/__tests__/`.
- `src/test/setup.ts` registers Testing Library cleanup and stubs `ResizeObserver` and `matchMedia`.
- Coverage focuses on behaviour: barrel exports, no callbacks on mount, answer normalisation, controlled and uncontrolled modes, invalid configuration, tab state retention, chart edge cases, animation timers, and the code runner's success, error, cancel and stale-result paths (with a test-only mock adapter).
- Layout, scrolling, keyboard and theme behaviour were checked in a real browser during development. Those checks are not part of the repository; there is no end-to-end suite.

## Build and deployment

- `npm run build` runs `tsc -b` (project references: `tsconfig.app.json` for `src`, `tsconfig.node.json` for `vite.config.ts`) and then `vite build`. Type errors fail the build.
- Output is a static site in `dist/`: `index.html` plus fingerprinted assets.
- Because routing uses the URL hash, any static file host can serve it without rewrite rules.
- Vite's `base` is not set, so the build expects to be served from the domain root.
- No deployment target, CI pipeline or environment configuration exists in the repository.

## Key decisions

| Decision | Rationale |
|---|---|
| Hash routing in `App.tsx`, no router | A handful of pages; works on any static host; `navigate` props leave room for a router later. |
| Local state only | No shared or persistent learner state exists, so a store would add structure with nothing to manage. |
| Content as JSX | Lets lessons compose any component directly; avoids a content schema or renderer that nothing needs yet. |
| shadcn primitives on Base UI | Accessible dialog, popover, tabs and accordion behaviour without writing it by hand. |
| Native form controls for practice | Selects, checkboxes and buttons work with touch and keyboard without extra code or libraries. |
| Unlayered `study-*` CSS with scoped variables | Predictable overrides of primitive styles and one place for each component's look. |
| Hand-written SVG charts | Three simple chart types did not justify a chart library. |
| KaTeX for math | Accessible HTML + MathML output and safe handling of untrusted LaTeX. |
| Authoring errors do not throw | One bad content item should not take down a lesson. |
| Code runner behind an adapter | Running learner code safely needs real isolation, which is a host decision and a separate system. |
| Scroll anchoring disabled on `html` and `body` | Measured fix for page jumps when revealing content. |

## Extending the application

**Add a lesson**

1. Add an entry to `lessons` in `App.tsx` with a unique `id`, `href` (`#id`), `unit` and `topic`.
2. Add its body as a block keyed on that ID, composed from study components.
3. The sidebar, breadcrumbs and previous / next links update from the data.

**Add a showcase page**

1. Create a page component in `src/demo/`.
2. Add it to `showcasePages` in `App.tsx`.

**Add a study component**

1. Check the [quick reference](COMPONENTS.md#quick-reference) first; extend or compose an existing component if it fits.
2. Create `src/components/learning/study-<name>.tsx` following the conventions above. Reuse `authoring.ts`, `hooks.ts` and `shared-parts.tsx`.
3. Add styles under a new section in `study-components.css`, following [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md#creating-a-new-component).
4. Export the component and its types from `learning/index.ts`.
5. Add tests in `__tests__/`, a demo in `src/demo/`, and an entry in `COMPONENTS.md` (quick reference and its category).

**Add a shadcn primitive**

Run `npx shadcn add <name>` (the installed CLI and `components.json` select the Base UI variant). If the generated file exports a variants helper, add its name to the allow-list in `eslint.config.js`.

**Before finishing any change**

Run `npm run lint`, `npm test` and `npm run build`. Check new UI at 320px and desktop widths, in light and dark themes.

**Do not**

- Add a backend, persistence, analytics or a router as a side effect of another change.
- Insert HTML strings, or bypass `isSafeUrl` for author-supplied addresses.
- Add theme state, global state or automatic scrolling to a component.
- Add a dependency for something native HTML or an existing component already does.

## Known gaps

Existing inconsistencies, recorded so they are not mistaken for design:

- `index.css` also defines a few `--study-*` variables with older values. `study.css` loads later and overrides them.
- `index.html` references `/favicon.svg`, which is not in `public/`.
- Lesson content and routing share one large file (`App.tsx`).

## Proposed improvements

None of these are implemented. They are options, not commitments.

- Add a React error boundary around page content, and make `StudyQuiz` use the non-throwing authoring notice.
- Split the bundle: load `katex` and `highlight.js` on demand, or per page.
- Move lesson content out of `App.tsx` into one module per lesson.
- Adopt a router through the existing `navigate` props if deep links or nested routes are needed.
- Add CI for lint, tests and build, and choose a deployment target (set Vite `base` if not served from the root).
- Add end-to-end and automated accessibility checks to the repository.
- Remove the duplicate tokens from `index.css` and add the missing favicon.
