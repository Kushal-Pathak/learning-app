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
- A content studio at `/studio/` (proof of concept): write study cards, keep a draft in the browser, and export or import them as JSON that the student app renders. See [Content documents](#content-documents).

Not present: backend, database, accounts, saved progress, analytics, real code execution. Content authoring is limited to the studio: one draft per browser, study cards only.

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
index.html                 Student app entry
studio/index.html          Studio entry, served at /studio/
src/
  main.tsx                 Mounts <App />, imports global styles
  App.tsx                  Theme, hash routing, choosing the page to show
  index.css                Tailwind, shadcn theme variables, base layer
  styles/
    study.css              Study tokens + styles of the original components
    study-components.css   Styles of the later components (imported by study.css)
  components/
    ui/                    shadcn primitives (generated; edit sparingly)
    layout/                AppShell, CourseSidebar, PageHeader, LessonNavigation, ErrorBoundary, useTheme
    learning/              Study components, shared helpers, tests
  course/                  The sample course
    course.ts              Every page's metadata in navigation order, the sidebar structure, page lookup
    overview-page.tsx      Overview page
    lesson-page.tsx        Layout shared by every lesson (header, introduction, example, body, navigation)
    showcase-page.tsx      Layout of a showcase page
    lessons/               One module per lesson body, plus sample tables and questions they share
  content/                 Content engine: document types, validation, block registry, renderer, tests
  studio/                  Authoring studio: editor, draft storage, import/export, studio.css, tests
  demo/                    Showcase pages, authored demo diagrams, sample content JSON
  assets/demo/             Demo media (SVG image, MP4 clip, WebVTT subtitles)
  lib/utils.ts             cn()
  test/setup.ts            Vitest setup (cleanup, jsdom stubs)
docs/                      Documentation
public/                    Static files copied as-is
```

Path alias: `@/` resolves to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## Layers and dependency direction

```
App.tsx, course/, demo/  →  content/  →  components/layout, components/learning  →  components/ui  →  Base UI
studio/         →  content/, components/layout, components/learning, components/ui
```

- `ui/` knows nothing about study concepts. Files there come from the shadcn CLI.
- `layout/` and `learning/` wrap `ui/` primitives and native HTML, and own all study-specific styling.
- `content/` turns JSON content into study components. It knows nothing about the studio, storage or files.
- `course/` and `demo/` hold content and compose components; `App.tsx` chooses which page to show. Components never import from any of them.
- `studio/` is reached only from the studio entry. ESLint (`no-restricted-imports` in `eslint.config.js`) rejects imports of it from anywhere else, so no authoring code reaches the student bundle.
- One deliberate cross-link: `learning/study-link.tsx` wraps `layout/study-link.tsx`, so content links and navigation links share one anchor implementation.

Each of `layout/`, `learning/` and `content/` has a barrel `index.ts`. Outside code imports from the barrel; files inside a folder import siblings directly to avoid circular imports.

## Component organization

Conventions (all followed by the existing code):

- One component per kebab-case file, PascalCase export, exported prop types.
- Educational content is passed as `ReactNode`. Values that are compared or parsed are primitives (IDs, accepted answers, LaTeX).
- Components are independent: several instances can share a page and nest inside each other.
- Interactive components support uncontrolled use by default and a controlled mode where useful (`open`, `value`, `revealed`, `checkedIds`). Callbacks fire only on user action, never on mount.
- Shared internals in `learning/`, not exported from the barrel:
  - `authoring.ts`: ID validation, URL allowlist, deterministic shuffle, development warnings.
  - `hooks.ts`: overflow detection, element width, reduced-motion preference.
  - `shared-parts.tsx`: authoring-error notice and the question number, check/retry button and feedback block used by practice components. The notice, `AuthoringError`, is also exported from the barrel for the content engine.
  - `chart-scale.ts`: pure axis-scale maths for `StudyChart`.
- Composition over configuration: larger components reuse smaller ones (`StudyExample`, `StudyVideo` and `StudyChart` use `StudyAccordion`; `StudyChart` uses `StudyTable`).

## Routing and navigation

There is no router library. `App.tsx` implements hash routing:

- The current page ID is `window.location.hash` without `#`. On load, an empty or unknown hash opens the default lesson (`DEFAULT_PAGE_ID`, `formatted`).
- After that, an empty hash opens the default lesson, and a hash that is not a page ID is an in-page anchor (the skip link's `#main-content`, a heading `id`): the browser moves to it and the page stays.
- A `hashchange` listener updates the page, scrolls to the top and moves focus to `#main-content`.
- Page IDs: `overview`, each lesson's `id`, and each showcase page's `id` (`showcase-*`), all from `course/course.ts` (`isPageId`).
- Previous / next links walk one ordered list: lessons, then showcase pages.

Layout components accept an optional `navigate(href)` prop. It is unused today; it exists so a client-side router can be plugged in without changing those components.

The studio is a second HTML page, not a route: `studio/index.html` loads `src/studio/main.tsx`, and `vite.config.ts` builds both pages (`build.rolldownOptions.input`). A small plugin there redirects `/studio` to `/studio/` under `npm run dev` and `npm run preview`, because Vite's fallback would otherwise serve the student app at `/studio`. Static hosts normally add the trailing slash for a folder with an `index.html`.

## State management

- No global store and no React context for app state.
- `App.tsx` owns two pieces of app state: `theme` and `page`. The theme comes from `useTheme()` (`layout/use-theme.ts`), which both entries use.
- Everything else is local `useState` inside the component that needs it. The studio keeps the document being edited in one `useReducer` at its root (`studio/document-reducer.ts`).
- Persistence: the theme in `localStorage["study-theme"]`; and, in the studio only, the author's draft (`study-studio-draft`) and the draft it last replaced (`study-studio-draft-backup`). All draft storage code is in `studio/draft-storage.ts`. Learner answers are never stored.

## Data flow and content

- There is no network data. All content is authored in TypeScript/JSX and bundled.
- `course/course.ts` defines `lessons` (metadata plus each lesson's `Body` component), `showcasePages` and `course` (units and topics for the sidebar). Everything that lists pages (sidebar, breadcrumbs, previous / next links, routing) reads these lists.
- Each lesson body is its own module in `course/lessons/`; `lesson-page.tsx` places it under the lesson's header, introduction card and example. Lesson state (such as the formatted lesson's reveal button) lives in the body and resets when the learner leaves the page.
- Showcase page bodies live in `src/demo/`, one component per page.
- Data flows one way: content → props → components. Results flow back only through optional callbacks (`onSubmit`, `onCheckedChange`, and similar).
- The "Component showcase" unit is demo material, not part of the sample syllabus.
- Content made in the studio is JSON, rendered by the content engine. The showcase page "Content from JSON" (`src/demo/content-demo.tsx`) renders the bundled `src/demo/content-sample.json` this way.

### Content documents

A content document is versioned JSON. The studio exports it, and any page can render it:

```json
{
  "format": "learning-app/content",
  "version": 1,
  "id": "doc_4f9a2c81d03b7e65",
  "title": "Introduction to streams",
  "blocks": [
    { "id": "blk_91c0e4a7b2d35f08", "type": "card",
      "data": { "title": "What is a stream?", "description": "A stream is …" } },
    { "id": "blk_4a7e19c0b35d82f6", "type": "accordion",
      "data": { "question": "Why use streams?" },
      "children": [
        { "id": "blk_8f20d6b1c74e9a35", "type": "card",
          "data": { "title": "Device independence", "description": "…" } }
      ] }
  ]
}
```

- **Order** is the array order, at every level. Block `id`s are unique across the whole document, nested blocks included.
- **`type`** names the content (`card`), not a component. **`data`** holds content only: no class names or heading levels. The heading level depends on where content is shown, so it is a `ContentRenderer` prop (default 3), and each nesting level steps it down by one.
- **`children`** is the ordered list of blocks inside a container. It is structure, so it sits beside `data`, not in it. `children` is a reserved field name on blocks; `childBlocks(block)` is the one way code reads it, so named slots for multi-part components could later be added beside it in one place.
- **Block types**:
  - `card`: `title` and `description` are plain text; line breaks are kept and no markup is interpreted.
  - `accordion` (a container of cards and accordions): `question` (text), and optionally `number` (whole number from 1), `defaultOpen`, `showAnswerLabel` (true or false), `showLabel` and `hideLabel` (button labels; empty means the default).
- **Nesting rules**: one function, `checkPlacement` (`content/registry.ts`), decides whether a block can be shown where it is. The renderer and the studio both use it.
  - A container lists the types it may hold (`container.childTypes` in the registry); a block without `container` is a leaf.
  - Blocks are shown up to `MAX_BLOCK_DEPTH` (4) levels deep.
  - A block that breaks a rule (too deep, not allowed in its container, a leaf with children, an unknown type) shows the authoring notice and is kept unchanged.
  - An accordion with an empty question or no children also shows the notice.
- **Validation**: `parseDocument(value: unknown)` (`content/parse.ts`) never throws.
  - It rejects a document whose structure is wrong, at any depth, with a message that names the block's position (for example `Block 2 › 1 repeats the id "x"`). Structure means format, version, id, title, the `blocks` list, each block's `id`/`type`/`data`, `children` that is a list of blocks, and unique IDs.
  - It does not reject content nested deeper than the display limit, so a later version can raise the limit without older builds refusing its files.
  - Block data and nesting rules are checked when a block renders.
- **Lossless**: fields, block types and nested blocks the app does not know are kept through parse, edit and export.
- **Versions**: `CONTENT_VERSION` rises only for a breaking change; adding a block type or `children` did not. Version 1 files without `children` are unchanged. A document newer than the app is refused with a message. There are no migrations yet.
- **Rendering**: `ContentRenderer` walks the tree. For each block it applies the nesting rules, looks the type up in the registry (a parser and a render function), and hands a container its already rendered children. Every block has its own error boundary. The studio preview and student pages use the same renderer.

To show static content on a page, import the JSON and pass it through `parseDocument`; do not trust the inferred JSON type. See `src/demo/content-demo.tsx`.

## Styling and theming

Three stylesheets, loaded in this order by `main.tsx`:

1. `index.css`: Tailwind, `tw-animate-css`, shadcn variables, base layer.
2. `styles/study.css`: `--study-*` tokens on `:root` and `.dark`, then styles for the original components. Its first line imports `study-components.css`.

The studio entry loads the same two, then `src/studio/studio.css` (studio-only `studio-*` classes, built from the same tokens). The student app never loads it.

Rules that matter when writing styles:

- Components combine Tailwind utilities with `study-*` classes. Colours come from tokens, never literals in components.
- `study.css` and `study-components.css` are **unlayered**, so they override Tailwind utilities on the same element. Component roots therefore set no margin; pages space them with utilities such as `space-y-4`.
- Component-specific variables are scoped to the component root (for example `.study-quiz`, `.study-code`, `.study-chart`).
- Dark mode is the `.dark` class on `<html>`, toggled by `useTheme()`. The initial theme is the saved value, else the system preference. Components hold no theme state.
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
- **Content documents** are untrusted input, whether imported, stored or bundled. `parseDocument` validates them, React renders their text, and nothing in them is treated as HTML. Imported files over 1 MB are refused without being read.
- **Privacy**: no network requests, tracking or identity collection. Studio drafts stay in the author's browser. No secrets or environment variables are required.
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

- The student app loads an entry chunk and a chunk it shares with the studio: about 948 kB together, 302 kB gzipped. There is no other code splitting. `highlight.js` and `katex` are the largest contributors.
- The studio adds its own chunk (about 21 kB) and stylesheet (about 5 kB), loaded only at `/studio/`.
- KaTeX fonts are emitted as separate files and fetched only when a formula needs them.
- Figures lazy-load images and reserve their dimensions; videos use `preload="metadata"`.
- No animation runs unless the learner starts it.

## Error handling

- **Authoring errors** (duplicate or empty IDs, invalid options, unsupported URLs): the component renders a local notice or a safe fallback and logs with `console.error` in development. The rest of the page keeps working. Every study component, `StudyQuiz` included, follows this rule.
- **Runtime failures**: broken images and videos show a text fallback; invalid LaTeX shows its source and the parser message; a failed or cancelled code run shows a status line.
- **Content and drafts**:
  - An invalid imported file is refused with a specific message, and the current draft is not touched.
  - A block that cannot be rendered shows the authoring notice.
  - Replacing a non-empty draft (New, Import, Restore) asks first, offers a download, and keeps the replaced draft as the backup.
  - A stored draft that cannot be read opens a recovery screen (download or discard), with autosave off until the author chooses.
  - If storage refuses a save, a warning stays visible, and editing and export keep working.
  - If another tab saved the draft, autosave pauses and the author chooses which version to keep. The other version becomes the backup.
- **Unexpected render errors** (a bug, not invalid content) are contained by `ErrorBoundary` (`layout/error-boundary.tsx`):
  - `App.tsx` wraps the page, so the header and sidebar keep working and the page shows the authoring notice. Navigating to another page tries again.
  - `ContentRenderer` wraps each block, so one failing block does not hide the others. Editing the block in the studio tries again.

## Testing

- Unit and component tests run with `npm test` (Vitest, jsdom). Tests live in a `__tests__/` folder beside the code they cover: `src/` (routing in `App.tsx`), `src/course/` (course data integrity), `src/components/layout/`, `src/components/learning/`, `src/content/` and `src/studio/`.
- Content and studio coverage:
  - Hostile documents are rejected with a message and never throw.
  - Unknown fields and block types survive parse, edit and export.
  - A bad block shows a notice while the others render.
  - The reducer is tested on its own.
  - Draft storage handles failed, unavailable, corrupt and newer drafts.
  - Autosave does not save on mount, saves on a delay and when the tab is hidden, and pauses on a conflict with another tab.
  - Move and remove keep keyboard focus.
  - Import, export and restore are covered, including that an invalid import leaves the draft unchanged.
  - Nested content: recursive parsing with positioned messages, every nesting rule in the renderer, heading levels per level, the tree operations (including structural sharing), building a four-level tree in the studio, the depth limit on add buttons, removing a container with or without its contents, focus after nested moves, collapse, and nested import and export round trips.
- `src/test/setup.ts` registers Testing Library cleanup and stubs `ResizeObserver` and `matchMedia`.
- Coverage focuses on behaviour: barrel exports, no callbacks on mount, answer normalisation, controlled and uncontrolled modes, invalid configuration, tab state retention, chart edge cases, animation timers, and the code runner's success, error, cancel and stale-result paths (with a test-only mock adapter).
- Layout, scrolling, keyboard and theme behaviour were checked in a real browser during development. Those checks are not part of the repository; there is no end-to-end suite.

## Build and deployment

- `npm run build` runs `tsc -b` (project references: `tsconfig.app.json` for `src`, `tsconfig.node.json` for `vite.config.ts`) and then `vite build`. Type errors fail the build.
- Output is a static site in `dist/`: `index.html`, `studio/index.html` and fingerprinted assets.
- Because routing uses the URL hash, any static file host can serve it without rewrite rules.
- Vite's `base` is not set, so the build expects to be served from the domain root.
- CI (`.github/workflows/ci.yml`) runs `npm run lint`, `npm test` and `npm run build` on Node 22 for pull requests and pushes to `main`.
- No deployment target or environment configuration exists in the repository.

## Key decisions

| Decision | Rationale |
|---|---|
| Hash routing in `App.tsx`, no router | A handful of pages; works on any static host; `navigate` props leave room for a router later. |
| Local state only | No shared or persistent learner state exists, so a store would add structure with nothing to manage. |
| Content as JSX, plus JSON from the studio | Hand-written lessons compose any component directly. Content authored in the studio is JSON rendered by `ContentRenderer`, so it can be made without editing code. |
| Studio as a second HTML page | A real `/studio/` address without a router. The student entry never imports studio code. |
| Hand-written validation, no schema library | One block type does not justify a dependency. Each registry entry owns its parser, so a library can replace them one at a time. |
| Drafts in `localStorage` | Text-only drafts are small, and synchronous writes make the save on tab close reliable. Move to IndexedDB (changing only `studio/draft-storage.ts`) if drafts ever hold media. |
| Move buttons, no drag and drop | Works with keyboard and touch without a library, like `StudyReorder`. |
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

1. Create `src/course/lessons/<id>.tsx` exporting the lesson body, composed from study components. Reuse the shared tables and questions in that folder where they fit.
2. Add an entry to `lessons` in `src/course/course.ts` with a unique `id`, `href` (`#id`), `unit`, `topic`, the introduction (`heading`, `body`), an optional example (`code`, `output`) and `Body`.
3. The sidebar, breadcrumbs, previous / next links and routing update from the data. `course/__tests__/course.test.ts` checks that the IDs, links and units stay consistent.

**Add a showcase page**

1. Create a page component in `src/demo/`.
2. Add it to `showcasePages` in `src/course/course.ts`.

**Add a study component**

1. Check the [quick reference](COMPONENTS.md#quick-reference) first; extend or compose an existing component if it fits.
2. Create `src/components/learning/study-<name>.tsx` following the conventions above. Reuse `authoring.ts`, `hooks.ts` and `shared-parts.tsx`.
3. Add styles under a new section in `study-components.css`, following [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md#creating-a-new-component).
4. Export the component and its types from `learning/index.ts`.
5. Add tests in `__tests__/`, a demo in `src/demo/`, and an entry in `COMPONENTS.md` (quick reference and its category).

**Add a content block type**

1. Create `src/content/blocks/<type>.tsx` exporting the block's data type and its `BlockDefinition`. `parse` checks stored data and must not throw. `render` maps data to study components.
2. Add the type to `BlockDataMap` and `blockRegistry` in `content/registry.ts`. For a container, add `container: { childTypes: [...] }` to its registry entry and render `context.children` where its content goes (the engine renders the children, one heading level down). Add it to the `childTypes` of any container that may hold it.
3. Add an editor form and an entry in `studio/block-editors.ts`. TypeScript reports a block type without an editor. The studio adds the nested list, move, remove and collapse controls for containers itself.
4. Add tests in `content/__tests__/` and `studio/__tests__/`, and update [Content documents](#content-documents).

Content held in `ReactNode` props (rich text, nested components) needs a content model first; today every content field is plain text.

**Add a shadcn primitive**

Run `npx shadcn add <name>` (the installed CLI and `components.json` select the Base UI variant). If the generated file exports a variants helper, add its name to the allow-list in `eslint.config.js`.

**Before finishing any change**

Run `npm run lint`, `npm test` and `npm run build`. Check new UI at 320px and desktop widths, in light and dark themes.

**Do not**

- Add a backend, persistence, analytics or a router as a side effect of another change.
- Insert HTML strings, or bypass `isSafeUrl` for author-supplied addresses.
- Add theme state, global state or automatic scrolling to a component.
- Add a dependency for something native HTML or an existing component already does.
- Import `src/studio/` from outside it, or put storage or file handling in `src/content/`.
- Store presentation (class names, heading levels, colours) in content documents.

## Known gaps

Existing inconsistencies, recorded so they are not mistaken for design:

- `index.html` references `/favicon.svg`, which is not in `public/`.
- Content documents support study cards and accordions (which nest), with plain text only: no inline formatting or other components yet. Blocks can be moved up and down within their own list, but not into or out of an accordion.
- In nested accordions, closing an outer accordion resets the ones inside it, and each open panel is a named region for screen readers. Both are existing `StudyAccordion` behaviour.
- The studio keeps one draft per browser and is open to anyone who can load the site (it changes only their own browser's storage).
- An unknown hash on load silently opens the default lesson instead of a "page not found" message.

## Proposed improvements

None of these are implemented. They are options, not commitments, roughly in the order they become worth doing as the course grows.

- Define a content model for rich text (bold, inline code, links, terms), so more lessons can be authored as JSON instead of JSX. Nested blocks exist; rich text is the main remaining decision before content authoring can scale.
- Let authors move blocks into and out of containers in the studio (indent and outdent buttons). Today "Keep its contents" when removing an accordion is the only way to lift blocks out.
- Adopt a router through the existing `navigate` props once pages need URL parameters (such as course / unit / topic) or a "not found" page. `course/course.ts` already lists every page, so it can become the route table.
- Load pages on demand (`React.lazy` for each lesson `Body` and showcase `Demo`) and `katex` / `highlight.js` only where used. Note the trade-off: today the whole course works offline once loaded; with on-demand loading, opening a new page needs the network unless the assets are cached.
- Choose a deployment target (set Vite `base` if not served from the root), and decide whether production builds include the studio.
- Add end-to-end and automated accessibility checks to the repository.
- Add the missing favicon.
