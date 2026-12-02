# Study components

Reusable learning components for lesson pages. They are subject-independent: the sample course is C programming, but nothing in the components is specific to it.

- Learning components: `src/components/learning/` (import from `@/components/learning`)
- Layout components: `src/components/layout/` (import from `@/components/layout`)
- Styles: `src/styles/study.css` (tokens and the original components) and `src/styles/study-components.css` (the components added later, imported by `study.css`)

## Preview and checks

| Command | What it does |
|---|---|
| `npm run dev` | Start the app. The sidebar unit "Component showcase (demo)" has one page per component group. |
| `npm run build` | Type check (`tsc -b`) and production build. |
| `npm run lint` | ESLint. |
| `npm test` | Vitest unit tests (`src/components/learning/__tests__/`). |

Demo pages (hash routes): `#showcase-typography`, `#showcase-visuals`, `#showcase-data`, `#showcase-practice`, `#showcase-code`. The course overview (`#overview`) has an index of every component and its page. The lesson `#formatted` shows the original components in a full lesson.

## Design system

### Tokens

Defined on `:root` and `.dark` in `src/styles/study.css`. Use the tokens; do not hard-code colours in components.

| Token | Purpose | Light | Dark |
|---|---|---|---|
| `--study-surface` | Component background | `#ffffff` | `#18181b` |
| `--study-canvas` | Recessed areas | `#f4f4f5` | `#101012` |
| `--study-heading` | Headings, strong text | `#09090b` | `#fafafa` |
| `--study-description` | Body text | `#3f3f46` | `#c4c4cc` |
| `--study-muted` | Captions, labels (on surface only) | `#71717a` | `#a1a1aa` |
| `--study-border` / `--study-button-border` | Borders | `#e4e4e7` / `#d4d4d8` | `#303036` / `#45454d` |
| `--study-accent` | Links, active states | `#1d4ed8` | `#bfdbfe` |
| `--study-accent-bg` / `--study-accent-border` | Accent surface | `#eff6ff` / `#bfdbfe` | `#192b45` / `#365985` |
| `--study-success`, `-bg`, `-border` | Correct state | `#15803d` | `#86efac` |
| `--study-error`, `-bg`, `-border` | Incorrect state, errors | `#b91c1c` | `#fca5a5` |
| `--study-code-bg`, `--study-mono` | Inline code | `#f4f4f5` | `#27272a` |
| `--study-chart-1` … `-4` | Chart series (scoped to `.study-chart`) | `#257de0` `#f47230` `#00b894` `#f2a600` | `#338ced` `#e76624` `#00a888` `#d28e05` |

The theme is the `.dark` class on `<html>`, set by `App.tsx`. Components never keep their own theme state.

### Typography and spacing

- Page `h1` comes from `PageHeader`. Inside a lesson start at `h2`.
- H2 18px (20px from 768px) bold; H3 16px; H4 15px; H5 14px; H6 13px uppercase.
- Body 15px, line height 1.75. Captions and labels 11–13px. Inline code 0.87em monospace.
- Radius 8px, or 10px for larger blocks; 1px borders; padding 16px mobile, 20–24px desktop.
- Component roots set **no margin**. Space siblings with a parent utility such as `space-y-4` (24px between sections, 12–16px between related blocks).

### Rules for new styles

- Styles in `study.css` and `study-components.css` are unlayered, so they override Tailwind utilities on the same element. Do not set `margin` on a component root.
- Reuse `.study-flow` for any body area that accepts mixed content. It keeps inline text flowing and spaces block children by 12px.
- Practice components reuse the `.study-quiz*` classes and tokens through `shared-parts.tsx`. Do not copy those styles.
- Revealed content appears in normal flow. No `scrollIntoView`, no focus-driven scrolling. `html, body { overflow-anchor: none }` in `study.css` prevents scroll jumps; keep it.

## Composition rules

- `StudyParagraph` takes inline content only. Put tables, lists, code blocks and display formulas next to it as siblings.
- Inside `StudyAccordion` and `StudyQuiz` explanations, wrap sentences in `<p>`. Those two bodies are flex columns, so loose text mixed with inline elements is split into separate lines.
- Do not put buttons, links or other controls inside a tab label, a checklist label, an accordion question or a `StudyTerm`.
- Interactive items need stable, unique `id` values. Duplicate or empty IDs show a local "content could not be shown" notice (and a console error in development) instead of crashing the page. `StudyQuiz` is the exception: it throws on invalid configuration (original behaviour).
- State is local to each instance. Closing a `StudyAccordion` unmounts its content, so anything inside it resets. `StudyTabs` keeps inactive panels mounted, so answers survive tab changes. `StudyMatching` and `StudyReorder` reset when their item IDs change.
- No component saves answers, sends requests or tracks learners. Use the `onSubmit` / `on…Change` callbacks if the host app wants to record results. Callbacks never fire on mount.
- Practice components check answers in the browser, so the answers are visible in the page source. They are for practice, not for secure assessment.

### Which component?

| Need | Use | Not |
|---|---|---|
| Definition, concept, summary | `StudyCard` | `StudyCallout` |
| Note, tip, warning that must stand out | `StudyCallout` | `StudyCard` |
| Short related points | `StudyList` | `StudySteps` |
| Procedure where each step has its own explanation, code or table | `StudySteps` | `StudyList` |
| Question with a longer answer to reveal, any content | `StudyAccordion` | `StudyFlashcard` |
| Quick recall of one fact or formula | `StudyFlashcard` | `StudyAccordion` |
| Code to read (output written by the author) | `CodeBlock` | `StudyCodeRunner` |
| Code to edit and really execute | `StudyCodeRunner` | `CodeBlock` |
| Problem → solution → answer | `StudyExample` | nested cards |

## Component catalog

All learning components accept `className`. `ReactNode` props accept text or JSX.

### Layout (`@/components/layout`)

| Component | Props | Notes |
|---|---|---|
| `AppShell` | `course`, `theme`, `onThemeChange`, `activeTopicId?`, `overviewActive?`, `brand?`, `studentName?`, `navigate?`, `children` | Header, sidebar (sheet on mobile), 800px reading column, skip link. |
| `CourseSidebar` | `course`, `activeTopicId?`, `overviewActive?`, `navigate?`, `onFollow?` | Used by `AppShell`. |
| `PageHeader` | `title`, `description?`, `eyebrow?`, `breadcrumbs?`, `navigate?` | Renders the page `h1`. |
| `LessonNavigation` | `previous?`, `next?`, `navigate?` | Previous / next links. |

### Original learning components

| Component | Props | Notes |
|---|---|---|
| `StudyCard` | `title: string`, `description: ReactNode`, `headingLevel?` | |
| `CodeBlock` | `code`, `language?`, `filename?`, `output?`, `showOutput?`, `showLineNumbers?`, `showCopyButton?` | Read-only, syntax highlighted. |
| `StudyTable` | `headers`, `rows`, `caption?`, `ariaLabel?` | Scrolls inside itself when wide. |
| `StudyList` | `items`, `type?: "ordered" \| "unordered"`, `title?`, `start?`, `headingLevel?` | Nest by passing a `StudyList` as an item. |
| `StudyAccordion` | `question`, `children`, `number?`, `defaultOpen?`, `open?`, `onOpenChange?`, `showLabel?`, `hideLabel?`, `showAnswerLabel?` | Controlled or uncontrolled. |
| `StudyQuiz` | `question`, `options: {id, label}[]`, `correctOptionId`, `explanation`, `number?`, `allowRetry?`, `onSubmit?` | `correctOptionId` must match an option `id`. |
| `StudyCallout` | `children`, `variant?: "note" \| "tip" \| "important" \| "warning" \| "mistake" \| "exam"`, `title?`, `showTitle?`, `showIcon?` | |

### Typography

```tsx
<StudyHeading level={3} id="syntax">General syntax</StudyHeading>
<StudyParagraph>
  Call <StudyInlineCode>scanf()</StudyInlineCode>, then read the{" "}
  <StudyLink href="#formatted">next lesson</StudyLink>.
</StudyParagraph>
<StudyDivider />
<StudyQuote source="Course notes" cite="Unit 3">Quoted text.</StudyQuote>
```

| Component | Props | Notes |
|---|---|---|
| `StudyHeading` | `children`, `level?: 2–6` (default 2), `id?` | Native heading. No automatic IDs. |
| `StudyParagraph` | `children` | Native `p`. Inline content only. |
| `StudyInlineCode` | `children` | Native `code`. Long tokens wrap. |
| `StudyLink` | anchor attributes, `href`, `navigate?`, `showExternalIcon?` | Same tab by default. With `target="_blank"` it adds `rel="noopener noreferrer"` and a screen-reader note. Only relative, `http(s)`, `mailto` and `tel` addresses are linked; anything else renders as plain text. Built on the navigation link in `layout/study-link.tsx`. |
| `StudyDivider` | `spacing?: "sm" \| "md" \| "lg"` | Native `hr`. |
| `StudyQuote` | `children`, `source?`, `cite?` | `source` is who or what is quoted; `cite` is the title of the work, rendered in `<cite>`. Do not invent attributions. |

### Explanatory

**`StudyFigure`**: an image or an authored diagram.

```tsx
<StudyFigure src={diagramUrl} alt="What the image shows" width={760} height={170}
  number={2} caption="Caption text" zoomable />

<StudyFigure number={1} caption="Caption" zoomable
  ariaLabel="Short text alternative" description="Longer description">
  <MyInlineSvg />
</StudyFigure>
```

- Image props: `src`, `alt` (required; empty only for decoration), `width?`, `height?`, `loading?`. Content props: `children`, `ariaLabel?`, `description?`. Shared: `caption?`, `number?`, `zoomable?`.
- Use local images imported through Vite, or React-rendered SVG. HTML or SVG strings are not accepted.
- A broken or blocked image shows "Image unavailable" with the `alt` text.
- `zoomable` adds a "View larger" button that opens a dialog (Escape closes it, focus returns to the button).
- Give an authored SVG explicit `width` and `height`; it scales down to fit. To make a wide diagram scroll on small screens instead of shrinking, set a `minWidth` style on the SVG.
- Images are not recoloured in dark mode. Give image files their own background, or author diagrams with the `--study-*` tokens.
- Limitation: in the larger view an authored diagram is rendered a second time, so avoid hard-coded `id` attributes inside it.

**`StudySteps`**: `steps: {id, title?, content}[]`, `title?`, `start?` (default 1), `headingLevel?`. Ordered list with numbered markers; all steps are visible. An empty list renders nothing.

**`StudyFormula`**: `latex`, `display?` (default `true`), `number?`, `description?`.

```tsx
<StudyFormula latex="\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i" number={1} />
The area is <StudyFormula latex="\pi r^2" display={false} />.
```

- Rendered by KaTeX as HTML plus MathML. `trust` is off, so LaTeX cannot create links, images or HTML. Fonts are bundled locally.
- In a JSX attribute string write one backslash (`latex="\frac{1}{2}"`). In a JavaScript string write two (`{"\\frac{1}{2}"}`).
- `number` and `description` apply to display mode only. Long display equations scroll inside their own area.
- Invalid LaTeX shows the source and the reason (display) or the marked source (inline), and logs in development.

**`StudyTabs`**: `tabs: {id, label, content, disabled?}[]`, `defaultValue?`, `value?`, `onValueChange?`, `ariaLabel?`.

- Arrow keys move between tabs; Enter or Space selects. The tab list scrolls sideways when it does not fit.
- Pass `value` (controlled) or `defaultValue`, not both. An unknown value falls back to the first enabled tab.
- All panels are rendered up front and stay mounted; avoid very heavy content in many tabs.

**`StudyExample`**: `problem`, `solution`, `title?`, `number?`, `given?`, `answer?`, `revealSolution?` (default `false`), `headingLevel?`. With `revealSolution`, the solution and answer sit behind a "Show solution" accordion.

**`StudyTerm`**: `term: string`, `definition`. An inline button with a dotted underline that opens a popover on click, tap or keyboard. Escape or an outside click closes it.

**`StudyVideo`**: shared `title`, `caption?`, `transcript?`, `aspectRatio?` (default `"16/9"`).

```tsx
<StudyVideo src={clipUrl} title="Clip title"
  tracks={[{ src: subtitlesUrl, srcLang: "en", label: "English", kind: "subtitles" }]}
  transcript={<p>Transcript text.</p>} />

<StudyVideo provider="youtube" videoId="fNk_zzaMoSs" title="Video title" />
```

- Native: `src`, `poster?`, `tracks?`, `preload?` (`"metadata"` default). Native controls, never autoplays. A file that fails to load shows "Video unavailable".
- Embed: `provider: "youtube" | "vimeo"` and `videoId`. The address is built from an allowlist (`youtube-nocookie.com`, `player.vimeo.com`) after the ID format is checked. Nothing is requested from the provider until the learner presses "Load video from …".
- Only supply captions and transcripts that really match the media.

### Practice

All practice components follow `StudyQuiz`: attempt, explicit check, text and icon feedback, explanation, optional retry (`allowRetry`, default `true`). `number` shows "Question 01".

**`StudyFillBlank`**: `question`, `acceptedAnswers: string[]`, `explanation`, `placeholder?`, `caseSensitive?` (default `false`), `trimWhitespace?` (default `true`), `inputLabel?`, `onSubmit?: ({response, isCorrect})`.

- Comparison is exact after trimming and lower-casing as configured. No fuzzy, numeric or partial matching. Set `caseSensitive` for code.
- Enter checks the answer without submitting a surrounding form.

**`StudyFlashcard`**: `front`, `back`, `defaultRevealed?`, `revealed?`, `onRevealedChange?`, `frontLabel?`, `backLabel?`. Only the visible side is rendered. No flip animation.

**`StudyChecklist`**: `items: {id, label}[]`, `defaultCheckedIds?`, `checkedIds?`, `onCheckedChange?: (ids)`, `title?`, `showProgress?` (default `true`). Native checkboxes; shows "2 of 5 completed". Nothing is persisted.

**`StudyMatching`**: `pairs: {id, prompt, match}[]`, `question?`, `explanation?`, `choiceOrder?`, `onSubmit?: ({assignments, correctCount, total, isCorrect})`.

- Answers are listed with letters in a fixed order (a deterministic shuffle of the IDs, or `choiceOrder`). Each prompt has a select; an answer can be used once; checking needs every prompt answered.
- Needs 2–26 pairs. Two identical plain-text prompts or matches are an authoring error.

**`StudyReorder`**: `items: {id, content}[]` in the correct order, `explanation`, `question?`, `initialOrder?`, `onSubmit?: ({order, correctOrder, isCorrect})`. Move up / Move down buttons, with position changes announced. Starts from a deterministic scramble or a valid `initialOrder`. Retry restores the starting order. Needs at least two items.

### Visual

**`StudyChart`**: `type: "bar" | "line" | "scatter"`, `ariaLabel` (required), `caption?`, `xLabel?`, `yLabel?`, `unit?`, `dataTable?: "collapsed" | "expanded" | "hidden"`.

```tsx
<StudyChart type="bar" ariaLabel="Marks by subject"
  labels={["Maths", "Physics"]} series={[{ values: [78, 64] }]} yLabel="Marks" />

<StudyChart type="scatter" ariaLabel="Hours and score"
  series={[{ points: [{ x: 1, y: 42 }, { x: 2, y: 50 }] }]} />
```

- Bar and line: `labels` and `series: {name?, values}[]`. Scatter: `series: {name?, points: {x, y}[]}[]`.
- Bars always start at zero. `null`, missing and non-finite values are skipped, shown as "—" in the table and counted in the text summary. An empty dataset shows "No data to display."
- At most 4 series (3 for scatter). Series differ by marker shape or hatch as well as colour, and a legend appears for two or more.
- Every value is in the data table and the chart has a text summary. The hover read-out is extra and pointer-only.
- Hand-written SVG; no chart library and no animation.

**`StudyTimeline`**: `events: {id, date, dateTime?, title, content?}[]`, `title?`, `headingLevel?`. Events are shown in the order given. `dateTime` (machine-readable) renders a `<time>` element.

**`StudyAnimation`**: `frames: {id, content, explanation?}[]`, `title?`, `initialFrame?`, `allowPlay?` (default `false`), `intervalMs?` (default 1500, minimum 500), `aspectRatio?`.

- Previous, Next and Restart always; Play / Pause only with `allowPlay`. Playback never starts by itself, stops at the last frame and stops when the learner steps manually.
- With reduced motion requested, Play is not offered; manual stepping still works.
- Write `explanation` for every frame: it is the text equivalent of the visual.

### Code execution

**`StudyCodeRunner`**: `language`, `initialCode`, `stdin?`, `filename?`, `runCode?`, `unavailableMessage?`.

```ts
type RunCode = (
  request: { language: string; source: string; stdin: string },
  signal: AbortSignal,
) => Promise<{
  status: "success" | "compile-error" | "runtime-error" | "timeout" | "error";
  stdout: string;
  stderr: string;
  exitCode?: number | null;
  diagnostics?: string;
}>;
```

- Editor, input field, Run / Stop / Reset, and separate output and error panels. Stop aborts through the `AbortSignal`; late or stale results are ignored; Reset restores the code and input and clears the output.
- **Without `runCode`, Run is disabled** and the panel says execution is unavailable. No output is ever simulated. This is the current state of this project: it has no execution service.
- Changing `initialCode` later does not overwrite the learner's edits. Give the component a new `key` to reset it.

**To enable real execution**, the host app must supply a `runCode` adapter that calls an approved runner. The runner must:

1. Run code in real isolation (a sandboxed service or an isolated in-browser runtime), never on the web server's shell or in the page's own origin with `eval`.
2. Enforce time, memory, process and output limits itself, and block network access. A timeout in the UI is not a security control.
3. Stop the run when the request is aborted.
4. Keep service credentials on the server. Do not put secrets in client code.
5. Tell learners if their code leaves the device, and obtain consent where required.

The only mock adapter lives in `__tests__/code-runner.test.tsx` and must not be used outside tests.

## Media and assets

- Demo assets live in `src/assets/demo/` and are imported through Vite, so they are fingerprinted and need no public path.
- `input-processing-output.mp4` is a silent nine-second clip recorded from a canvas animation for the demo; `input-processing-output.en.vtt` repeats its on-screen text.
- To add a real lesson video, import the file and pass it as `src`, with WebVTT tracks for captions. Keep large videos out of the repository.

## Known limitations

- `StudyAccordion` keeps the height animation of the underlying shadcn accordion (disabled under reduced motion).
- Chart hover read-outs are not reachable by keyboard; use the data table.
- KaTeX adds about 270 kB to the JavaScript bundle and its font files to the build output. Fonts are fetched only when a formula uses them.
- `StudyTerm` triggers do not break across lines in the middle of a multi-word term.
