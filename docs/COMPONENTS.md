# Components

Reference for every reusable component in the repository: what it is for, its props, and how to use it. Check the quick reference before building anything new.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) (structure, routing, state, how to add a component) and [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (tokens, type, spacing, states). Live examples: run the app and open "Component showcase (demo)" in the sidebar.

## Quick reference

| I need to show… | Use | File (`src/components/`) |
|---|---|---|
| The app frame, header, sidebar | `AppShell` | `layout/app-shell.tsx` |
| Page title, description, breadcrumbs | `PageHeader` | `layout/page-header.tsx` |
| Previous / next lesson links | `LessonNavigation` | `layout/lesson-navigation.tsx` |
| A section heading | `StudyHeading` | `learning/study-heading.tsx` |
| Running text | `StudyParagraph` | `learning/study-paragraph.tsx` |
| A function name or short code in a sentence | `StudyInlineCode` | `learning/study-inline-code.tsx` |
| A link in lesson text | `StudyLink` | `learning/study-link.tsx` |
| A break between topics | `StudyDivider` | `learning/study-divider.tsx` |
| A quotation | `StudyQuote` | `learning/study-quote.tsx` |
| A definition, concept or summary | `StudyCard` | `learning/study-card.tsx` |
| A note, tip, warning or exam hint | `StudyCallout` | `learning/study-callout.tsx` |
| Short bullet or numbered points | `StudyList` | `learning/study-list.tsx` |
| A procedure with detail per step | `StudySteps` | `learning/study-steps.tsx` |
| Tabular data | `StudyTable` | `learning/study-table.tsx` |
| Code to read | `CodeBlock` | `learning/code-block.tsx` |
| Code to edit and run | `StudyCodeRunner` | `learning/study-code-runner.tsx` |
| Inline or display math | `StudyFormula` | `learning/study-formula.tsx` |
| An image or diagram | `StudyFigure` | `learning/study-figure.tsx` |
| A bar, line or scatter chart | `StudyChart` | `learning/study-chart.tsx` |
| A video | `StudyVideo` | `learning/study-video.tsx` |
| Events in order of time | `StudyTimeline` | `learning/study-timeline.tsx` |
| A visual that changes step by step | `StudyAnimation` | `learning/study-animation.tsx` |
| Alternative views of one topic | `StudyTabs` | `learning/study-tabs.tsx` |
| A worked problem and solution | `StudyExample` | `learning/study-example.tsx` |
| A term with a pop-up definition | `StudyTerm` | `learning/study-term.tsx` |
| A question with a hidden answer | `StudyAccordion` | `learning/study-accordion.tsx` |
| A multiple-choice question | `StudyQuiz` | `learning/study-quiz.tsx` |
| A typed one-word answer | `StudyFillBlank` | `learning/study-fill-blank.tsx` |
| Quick recall of one fact | `StudyFlashcard` | `learning/study-flashcard.tsx` |
| Pairing items | `StudyMatching` | `learning/study-matching.tsx` |
| Putting items in sequence | `StudyReorder` | `learning/study-reorder.tsx` |
| A self-check list | `StudyChecklist` | `learning/study-checklist.tsx` |

Easily confused:

| Use | Not | Because |
|---|---|---|
| `StudyCard` | `StudyCallout` | Cards hold core content; callouts interrupt it with a side remark. |
| `StudySteps` | `StudyList` | Steps carry their own explanation, code or table; lists are one line each. |
| `StudyFlashcard` | `StudyAccordion` | A flashcard swaps question for answer; an accordion keeps the question and adds any amount of content. |
| `CodeBlock` | `StudyCodeRunner` | The block's output is written by the author; the runner executes code through a real service. |
| `StudyExample` | Nested cards | It already separates problem, givens, solution and answer. |

## Conventions for all components

```tsx
import { StudyQuiz, type QuizResult } from "@/components/learning";
import { AppShell, PageHeader } from "@/components/layout";
```

- Every learning component accepts `className`. Props typed `ReactNode` accept text or JSX.
- Items in interactive collections need unique, non-empty `id` strings. Invalid configuration shows a local "content could not be shown" notice (and logs in development); no component throws. The notice is exported as `AuthoringError` (`component: string`, `message: string`, `className?`) for code that renders author-supplied content, such as the content engine.
- `StudyParagraph` takes inline content only. Put blocks next to it.
- Inside `StudyAccordion` answers and `StudyQuiz` explanations, wrap sentences in `<p>`; loose text mixed with inline elements is split into separate lines there.
- Never place controls inside a tab label, checklist label, accordion question or `StudyTerm`.
- State is local and nothing is saved. Callbacks never fire on mount.
- Practice answers are checked in the browser and are visible in the page source: practice only, not assessment.

## Layout

Import from `@/components/layout`. Types `Course`, `CourseUnit`, `LessonLink`, `Theme`, `Navigate` are exported from the same barrel, as is `useTheme()`. It returns `[theme, setTheme]`, starts from the saved choice (else the system preference), applies `.dark` and `color-scheme` to `<html>`, and saves changes to `localStorage["study-theme"]`. Use it once per page entry and pass the result to `AppShell`.

### AppShell

`layout/app-shell.tsx`. The page frame: sticky header with brand and theme toggle, course sidebar, centred reading column, skip link.

| Prop | Type | Default |
|---|---|---|
| `course` | `Course` | required |
| `theme` | `"light" \| "dark"` | required |
| `onThemeChange` | `(theme) => void` | required |
| `children` | `ReactNode` | required |
| `activeTopicId` | `string` | – |
| `overviewActive` | `boolean` | – |
| `brand` | `string` | `"Learn"` |
| `studentName` | `string` | – |
| `navigate` | `(href) => void` | – (plain links) |

```tsx
<AppShell course={course} theme={theme} onThemeChange={setTheme} activeTopicId="formatted">
  <PageHeader title="Formatted input and output" />
  …
</AppShell>
```

- Use once, at the root. It does not store the theme; the parent applies the `.dark` class.
- The sidebar is persistent from 1024px and a slide-in sheet below that.

### CourseSidebar

`layout/course-sidebar.tsx`. Unit and topic navigation. Rendered by `AppShell`; use it directly only for a custom shell. Props: `course`, `activeTopicId?`, `overviewActive?` (default `false`), `navigate?`, `onFollow?`. The unit containing the active topic opens automatically; the active link has `aria-current="page"`.

### PageHeader

`layout/page-header.tsx`. Breadcrumbs, optional eyebrow, the page `h1` and a description.

| Prop | Type | Default |
|---|---|---|
| `title` | `string` | required |
| `description` | `string` | – |
| `eyebrow` | `string` | – |
| `breadcrumbs` | `{ label: string; href?: string }[]` | `[]` |
| `navigate` | `(href) => void` | – |

Use once per page; it is the only source of `h1`. The last breadcrumb is the current page and is never a link.

### LessonNavigation

`layout/lesson-navigation.tsx`. Previous and next links at the end of a page. Props: `previous?: LessonLink`, `next?: LessonLink`, `navigate?`. Renders nothing when both are missing.

### ErrorBoundary

`layout/error-boundary.tsx`. Contains an unexpected render error (a bug, not invalid content) to one region, so the rest of the app keeps working.

| Prop | Type | Default |
|---|---|---|
| `fallback` | `ReactNode` | required |
| `children` | `ReactNode` | required |
| `resetKey` | `unknown` | – |

```tsx
<ErrorBoundary resetKey={page} fallback={<AuthoringError component="page" message="…" />}>
  <LessonPage lesson={lesson} />
</ErrorBoundary>
```

- Changing `resetKey` makes a failed boundary render its children again (the page ID, or a content block that was edited).
- Used around each page in `App.tsx` and each block in `ContentRenderer`. Invalid author content should still show `AuthoringError` from the component itself; the boundary is the last line of defence.

## Typography

```tsx
<StudyHeading>Formatted input and output</StudyHeading>
<StudyParagraph>
  <StudyInlineCode>scanf()</StudyInlineCode> reads values. See the{" "}
  <StudyLink href="#streams">streams lesson</StudyLink>.
</StudyParagraph>
<StudyDivider />
<StudyQuote source="Course notes" cite="Unit 3">Each specifier uses the next argument.</StudyQuote>
```

| Component | Props (default) | Notes |
|---|---|---|
| `StudyHeading` | `children`, `level?: 2–6` (`2`), `id?` | Native `h2`–`h6`. Start lessons at level 2 and do not skip levels. No automatic IDs. |
| `StudyParagraph` | `children` | Native `p`. Inline content only. |
| `StudyInlineCode` | `children` | Native `code`. Long tokens wrap. For multi-line code use `CodeBlock`. |
| `StudyLink` | anchor attributes, `href`, `navigate?`, `showExternalIcon?` (`false`) | Same tab unless `target="_blank"`, which adds `rel="noopener noreferrer"` and a screen-reader note. Links only relative, `http(s)`, `mailto` and `tel` addresses; anything else renders as plain text. |
| `StudyDivider` | `spacing?: "sm" \| "md" \| "lg"` (`"md"`) | Native `hr` with 12 / 24 / 40px margin. |
| `StudyQuote` | `children`, `source?`, `cite?` | `source` is who is quoted; `cite` is the title of the work, rendered in `<cite>`. Never invent an attribution. |

## Academic content

### StudyCard

`learning/study-card.tsx`. A bordered block for a definition, concept or summary.

| Prop | Type | Default |
|---|---|---|
| `title` | `string` | required |
| `description` | `ReactNode` | required |
| `headingLevel` | `2–6` | `3` |

Also accepts `div` attributes. `description` can hold other components (lists, callouts).

```tsx
<StudyCard title="What is a stream?" description="A sequence of data flowing to or from a program." />
```

### StudyCallout

`learning/study-callout.tsx`. A highlighted side remark.

| Prop | Type | Default |
|---|---|---|
| `children` | `ReactNode` | required |
| `variant` | `"note" \| "tip" \| "important" \| "warning" \| "mistake" \| "exam"` | `"note"` |
| `title` | `string` | variant name |
| `showTitle` / `showIcon` | `boolean` | `true` |

```tsx
<StudyCallout variant="warning" title="Handling end-of-file">Store the result in an <code>int</code>.</StudyCallout>
```

Has `role="note"`, so it is not announced as an alert. Can contain lists, tables, code, accordions and quizzes. Do not use it for the main explanation.

### StudyList

`learning/study-list.tsx`. Bulleted or numbered points.

| Prop | Type | Default |
|---|---|---|
| `items` | `ReactNode[]` | required |
| `type` | `"ordered" \| "unordered"` | `"unordered"` |
| `title` | `string` | – |
| `start` | `number` | `1` |
| `headingLevel` | `2–6` | `2` |

Nest by passing a `StudyList` inside an item. An empty list renders nothing.

### StudySteps

`learning/study-steps.tsx`. A numbered procedure in which each step has its own content.

| Prop | Type | Default |
|---|---|---|
| `steps` | `{ id; title?; content }[]` | required |
| `title` | `ReactNode` | – |
| `start` | `number` | `1` |
| `headingLevel` | `2–6` | `3` |

```tsx
<StudySteps title="Add two integers" steps={[
  { id: "read", title: "Read the values", content: <CodeBlock language="c" code="scanf(…);" /> },
  { id: "print", title: "Print the sum", content: "Use printf()." },
]} />
```

All steps are visible; there is no gating or progress. One step is valid; none renders nothing.

### StudyTable

`learning/study-table.tsx`. A semantic table with column headers.

| Prop | Type | Default |
|---|---|---|
| `headers` | `ReactNode[]` | required |
| `rows` | `ReactNode[][]` | required |
| `caption` | `string` | – |
| `ariaLabel` | `string` | `"Study data table"` |

Scrolls sideways inside itself when too wide, shows a hint, and becomes keyboard focusable. Missing cells show "—"; no rows shows "No data available."; no headers renders nothing. Column headers only: there are no row headers or merged cells.

### CodeBlock

`learning/code-block.tsx`. Read-only, syntax-highlighted code with an optional output panel.

| Prop | Type | Default |
|---|---|---|
| `code` | `string` | required |
| `language` | `string` | `"text"` |
| `filename` | `string` | – |
| `output` | `string` | – |
| `showOutput` | `boolean` | `true` |
| `showLineNumbers` | `boolean` | `true` |
| `showCopyButton` | `boolean` | `true` |

```tsx
<CodeBlock language="c" filename="main.c" code={source} output="Sum = 30" />
```

`output` is text written by the author; nothing is executed. Toggle `showOutput` for "predict the output" exercises. Unknown languages render unhighlighted. Long lines scroll inside the block.

### StudyFormula

`learning/study-formula.tsx`. Math typeset from LaTeX (KaTeX).

| Prop | Type | Default |
|---|---|---|
| `latex` | `string` | required |
| `display` | `boolean` | `true` |
| `number` | `string \| number` | – (display only) |
| `description` | `ReactNode` | – (display only) |

```tsx
<StudyFormula latex="\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i" number={1} />
<StudyParagraph>The area is <StudyFormula latex="\pi r^2" display={false} />.</StudyParagraph>
```

- In a JSX attribute string write one backslash; in a JavaScript string write two (`{"\\frac{1}{2}"}`).
- Output includes MathML for screen readers. LaTeX cannot produce links, images or HTML.
- Long display equations scroll inside their own area. Invalid LaTeX shows the source and the reason instead of failing.

### StudyFigure

`learning/study-figure.tsx`. An image, or a diagram written in JSX, with a caption.

| Prop | Type | Default |
|---|---|---|
| `src`, `alt` | `string` | required in image mode |
| `width`, `height` | `number` | – |
| `loading` | `"lazy" \| "eager"` | `"lazy"` |
| `children` | `ReactNode` | required in content mode |
| `ariaLabel` | `string` | – |
| `description` | `ReactNode` | – |
| `caption` | `ReactNode` | – |
| `number` | `number \| string` | – |
| `zoomable` | `boolean` | `false` |

```tsx
<StudyFigure src={diagramUrl} alt="Stages from source file to executable" width={760} height={170} number={2} caption="Compilation stages." zoomable />

<StudyFigure number={1} caption="The input, processing, output cycle." ariaLabel="Input leads to Processing, then Output.">
  <InputProcessOutputDiagram />
</StudyFigure>
```

- Pass either `src` or `children`. Import local images through Vite; HTML or SVG strings are not accepted.
- `zoomable` adds "View larger", which opens a dialog (Escape closes, focus returns). On small screens the dialog shows the visual at natural size and scrolls.
- A failed or blocked image shows "Image unavailable" with the `alt` text.
- Give an authored SVG a `width` and `height`. It shrinks to fit; set a `minWidth` style to make it scroll instead.
- Images are not recoloured in dark mode. An authored diagram is rendered twice while the dialog is open, so avoid fixed `id` attributes inside it.

### StudyChart

`learning/study-chart.tsx`. A simple bar, line or scatter chart with a data table.

| Prop | Type | Default |
|---|---|---|
| `type` | `"bar" \| "line" \| "scatter"` | required |
| `ariaLabel` | `string` | required |
| `labels` | `string[]` | required for bar and line |
| `series` | `{ name?; values: (number \| null)[] }[]`, or for scatter `{ name?; points: { x; y }[] }[]` | required |
| `xLabel`, `yLabel`, `unit` | `string` | – |
| `caption` | `ReactNode` | – |
| `dataTable` | `"collapsed" \| "expanded" \| "hidden"` | `"collapsed"` |

```tsx
<StudyChart type="bar" ariaLabel="Marks by subject" labels={["Maths", "Physics"]} series={[{ values: [78, 64] }]} yLabel="Marks" />
```

- Bars always start at zero. `null` and non-numeric values are skipped, shown as "—" in the table and counted in the text summary. No data shows "No data to display."
- At most 4 series (3 for scatter). Series also differ by marker shape or hatch; a legend appears for two or more.
- The chart redraws to its container width. The hover read-out is pointer-only; the table has every value.
- Not for dashboards: no stacking, dual axes, time scales or animation.

### StudyVideo

`learning/study-video.tsx`. A local video with native controls, or an opt-in embed.

| Prop | Type | Default |
|---|---|---|
| `title` | `string` | required |
| `src` | `string` | required for a local file |
| `poster` | `string` | – |
| `tracks` | `{ src; srcLang; label; kind?; default? }[]` | – |
| `preload` | `"metadata" \| "none"` | `"metadata"` |
| `provider`, `videoId` | `"youtube" \| "vimeo"`, `string` | required for an embed |
| `caption` | `ReactNode` | – |
| `transcript` | `ReactNode` | – |
| `aspectRatio` | `string` | `"16/9"` |

```tsx
<StudyVideo src={clipUrl} title="Input, processing and output" tracks={[{ src: vttUrl, srcLang: "en", label: "English" }]} transcript={<p>…</p>} />
<StudyVideo provider="youtube" videoId="fNk_zzaMoSs" title="Vectors" />
```

- Never autoplays. A file that cannot load shows "Video unavailable".
- Embeds accept only an ID for the listed providers. Nothing is requested from the provider until the learner presses "Load video from …".
- `transcript` appears behind a "Show transcript" accordion. Only supply captions and transcripts that match the media.

### StudyTimeline

`learning/study-timeline.tsx`. Events on a vertical line.

| Prop | Type | Default |
|---|---|---|
| `events` | `{ id; date; dateTime?; title; content? }[]` | required |
| `title` | `ReactNode` | – |
| `headingLevel` | `2–6` | `3` |

Events appear in the order given; dates are never parsed or sorted. `dateTime` renders a `<time>` element. Always vertical.

### StudyAnimation

`learning/study-animation.tsx`. A sequence of authored visual states the learner steps through.

| Prop | Type | Default |
|---|---|---|
| `frames` | `{ id; content; explanation? }[]` | required |
| `title` | `ReactNode` | – |
| `initialFrame` | `number` | `0` |
| `allowPlay` | `boolean` | `false` |
| `intervalMs` | `number` | `1500` (minimum 500) |
| `aspectRatio` | `string` | – |

- Previous, Next and Restart are always shown; Play / Pause only with `allowPlay`. Playback never starts by itself, stops at the last frame, and stops when the learner steps manually.
- With reduced motion requested, Play is not offered.
- `explanation` is the text equivalent of each frame and is announced when the frame changes. Write one for every frame.

### StudyTabs

`learning/study-tabs.tsx`. Switches between related views of the same topic.

| Prop | Type | Default |
|---|---|---|
| `tabs` | `{ id; label; content; disabled? }[]` | required |
| `defaultValue` | `string` | first enabled tab |
| `value` | `string` | – (controlled) |
| `onValueChange` | `(id) => void` | – |
| `ariaLabel` | `string` | – |

```tsx
<StudyTabs tabs={[
  { id: "syntax", label: "Syntax", content: <CodeBlock language="c" code="printf(…);" /> },
  { id: "why", label: "Explanation", content: <p>…</p> },
]} />
```

- Arrow keys move between tabs; Enter or Space selects. The tab list scrolls sideways when it does not fit.
- Inactive panels stay mounted but hidden, so answers inside them survive tab changes. All panels render up front.
- Do not hide content every learner must read in a second tab.

### StudyExample

`learning/study-example.tsx`. A worked example.

| Prop | Type | Default |
|---|---|---|
| `problem` | `ReactNode` | required |
| `solution` | `ReactNode` | required |
| `title` | `ReactNode` | – |
| `number` | `number` | – |
| `given` | `ReactNode` | – |
| `answer` | `ReactNode` | – |
| `revealSolution` | `boolean` | `false` |
| `headingLevel` | `2–6` | `3` |

```tsx
<StudyExample number={1} title="Area of a rectangle" problem="Find the area for l = 12 cm, w = 5 cm."
  solution={<StudyFormula latex="A = 12 \times 5 = 60" />} answer="60 cm²" revealSolution />
```

With `revealSolution`, the solution and answer sit behind a "Show solution" accordion. The solution can hold steps, formulas, code, tables and callouts.

### StudyTerm

`learning/study-term.tsx`. A term in running text that opens its definition. Props: `term: string`, `definition: ReactNode`.

```tsx
<StudyParagraph>A <StudyTerm term="compiler" definition="Translates source code into machine code." /> runs first.</StudyParagraph>
```

A real button with a dotted underline; opens on click, tap or keyboard, and closes with Escape or an outside click. Keep definitions short. A multi-word term does not break across lines.

## Interactive learning

Practice components share one flow: answer → explicit check → result with text and icon → explanation → optional "Try again". `number` shows "Question 01". `allowRetry` defaults to `true`.

### StudyAccordion

`learning/study-accordion.tsx`. A question whose answer is revealed on demand.

| Prop | Type | Default |
|---|---|---|
| `question` | `ReactNode` | required |
| `children` | `ReactNode` | required |
| `number` | `number` | – |
| `defaultOpen` | `boolean` | `false` |
| `open`, `onOpenChange` | `boolean`, `(open) => void` | – (controlled) |
| `showLabel` / `hideLabel` | `string` | `"Show answer"` / `"Hide answer"` |
| `showAnswerLabel` | `boolean` | `true` |
| `headingLevel` | `2–6` | `3` (the question's heading element; raise it for an accordion nested in other content) |

```tsx
<StudyAccordion number={1} question="What is a stream?"><p>A sequence of data.</p></StudyAccordion>
```

Each accordion is independent. Closing it unmounts its content, so a quiz inside it resets. Also used for hints, solutions, transcripts and data tables by changing the labels.

### StudyQuiz

`learning/study-quiz.tsx`. A single-answer multiple-choice question.

| Prop | Type | Default |
|---|---|---|
| `question` | `ReactNode` | required |
| `options` | `{ id; label }[]` | required, at least 2 |
| `correctOptionId` | `string` | required, must match an option |
| `explanation` | `ReactNode` | required |
| `number` | `number` | – |
| `allowRetry` | `boolean` | `true` |
| `onSubmit` | `({ selectedOptionId, correctOptionId, isCorrect }) => void` | – |

```tsx
<StudyQuiz question="Which stream receives input?" correctOptionId="b" explanation="stdin is standard input."
  options={[{ id: "a", label: "stdout" }, { id: "b", label: "stdin" }]} />
```

Native radio buttons. Shows the authoring notice instead of the quiz for fewer than two options, duplicate or empty IDs, or an unknown `correctOptionId`. One correct answer only.

### StudyFillBlank

`learning/study-fill-blank.tsx`. One typed answer.

| Prop | Type | Default |
|---|---|---|
| `question` | `ReactNode` | required |
| `acceptedAnswers` | `string[]` | required, at least 1 |
| `explanation` | `ReactNode` | required |
| `caseSensitive` | `boolean` | `false` |
| `trimWhitespace` | `boolean` | `true` |
| `placeholder` | `string` | `"Type your answer"` |
| `inputLabel` | `string` | `"Your answer"` |
| `number`, `allowRetry` | | see above |
| `onSubmit` | `({ response, isCorrect }) => void` | – |

```tsx
<StudyFillBlank question="The function that prints formatted output is ____." acceptedAnswers={["printf"]} caseSensitive explanation="C is case-sensitive." />
```

Exact comparison after the configured trimming and lower-casing; no partial, fuzzy or numeric matching. Enter checks without submitting a surrounding form. Set `caseSensitive` for code.

### StudyFlashcard

`learning/study-flashcard.tsx`. One recall card.

| Prop | Type | Default |
|---|---|---|
| `front`, `back` | `ReactNode` | required |
| `defaultRevealed` | `boolean` | `false` |
| `revealed`, `onRevealedChange` | `boolean`, `(revealed) => void` | – (controlled) |
| `frontLabel` / `backLabel` | `string` | `"Question"` / `"Answer"` |

Only the visible side is rendered. No flip animation, deck or scoring. Render several cards for a set.

### StudyMatching

`learning/study-matching.tsx`. Pair each prompt with one answer.

| Prop | Type | Default |
|---|---|---|
| `pairs` | `{ id; prompt; match }[]` | required, 2–26 |
| `question` | `ReactNode` | `"Match each item with the correct answer."` |
| `explanation` | `ReactNode` | – |
| `choiceOrder` | `string[]` (pair IDs) | stable shuffle |
| `number`, `allowRetry` | | see above |
| `onSubmit` | `({ assignments, correctCount, total, isCorrect }) => void` | – |

Answers are listed with letters; each prompt has a select. An answer can be used once, and checking needs every prompt answered. The answer order never changes between renders. Two identical plain-text prompts or matches are an authoring error. State resets when the pair IDs change. No drag and drop.

### StudyReorder

`learning/study-reorder.tsx`. Put items in the correct sequence.

| Prop | Type | Default |
|---|---|---|
| `items` | `{ id; content }[]` in the correct order | required, at least 2 |
| `explanation` | `ReactNode` | required |
| `question` | `ReactNode` | `"Arrange the items in the correct order."` |
| `initialOrder` | `string[]` (item IDs) | stable scramble |
| `number`, `allowRetry` | | see above |
| `onSubmit` | `({ order, correctOrder, isCorrect }) => void` | – |

Move up / Move down buttons; position changes are announced and focus follows the moved item. Retry restores the starting order. State resets when the item IDs change. No drag and drop.

### StudyChecklist

`learning/study-checklist.tsx`. A list the learner ticks off.

| Prop | Type | Default |
|---|---|---|
| `items` | `{ id; label }[]` | required |
| `defaultCheckedIds` | `string[]` | `[]` |
| `checkedIds`, `onCheckedChange` | `string[]`, `(ids) => void` | – (controlled) |
| `title` | `ReactNode` | – |
| `showProgress` | `boolean` | `true` |

Native checkboxes; the whole label is clickable. Shows "2 of 5 completed". Unknown checked IDs are ignored. Nothing is persisted and nothing is gated on completion.

### StudyCodeRunner

`learning/study-code-runner.tsx`. An editor that runs code through a host-supplied execution service.

| Prop | Type | Default |
|---|---|---|
| `language` | `string` | required |
| `initialCode` | `string` | required |
| `stdin` | `string` | `""` |
| `filename` | `string` | – |
| `runCode` | `RunCode` | – |
| `unavailableMessage` | `ReactNode` | built-in text |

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

- **Without `runCode`, Run is disabled** and the panel says execution is unavailable. This is the state of this project: it has no execution service. Output is never simulated.
- With an adapter: Run, Stop (aborts through the signal) and Reset. Late or stale results are ignored. Output and errors are shown as plain text.
- Changing `initialCode` later does not overwrite the learner's edits; pass a new `key` to reset.
- Plain textarea editor: no highlighting or autocomplete.

An adapter must call a runner that:

1. Runs code in real isolation, never on the web server's shell or with `eval` in the page.
2. Enforces time, memory, process and output limits itself and blocks network access.
3. Stops when the request is aborted.
4. Keeps credentials on the server.
5. Tells learners when their code leaves the device, and asks for consent where required.

The only mock adapter is in `learning/__tests__/code-runner.test.tsx` and is for tests.

## Content engine

`src/content/`, imported from `@/content`. Renders JSON content documents with the study components. The format and its rules are in [ARCHITECTURE.md](ARCHITECTURE.md#content-documents).

```tsx
import { ContentRenderer, parseDocument } from "@/content";
import { AuthoringError } from "@/components/learning";
import lesson from "./lesson.json";

const result = parseDocument(lesson);

result.ok
  ? <ContentRenderer document={result.document} />
  : <AuthoringError component="content document" message={result.message} />;
```

| Export | Purpose |
|---|---|
| `parseDocument(value: unknown)` | Validates a document; returns `{ ok: true, document }` or `{ ok: false, message }`. Never throws. |
| `ContentRenderer` | Props: `document`, `headingLevel?: 2–6` (`3`), `className?`. Renders blocks in order, spaced like page sections, and containers' children recursively, one heading level down per level. A block it cannot show, or one that fails while rendering (each block has its own `ErrorBoundary`), renders the authoring notice; the rest still render. Renders nothing for an empty document. |
| `blockRegistry`, `isBlockType`, `blockTypes` | The supported block types (`card` → `StudyCard`, `accordion` → `StudyAccordion`) with their parse and render functions, and for containers the child types they allow. |
| `checkPlacement`, `allowedChildTypes`, `isContainer`, `childBlocks`, `MAX_BLOCK_DEPTH` | The nesting rules, shared by the renderer and the studio. |

- A `card` block's `data` is `{ title: string, description: string }`. The description is plain text with line breaks kept. A card with an empty title shows the notice instead of a heading.
- An `accordion` block's `data` is `{ question: string, number?, defaultOpen?, showLabel?, hideLabel?, showAnswerLabel? }`, and its `children` are the cards and accordions in its answer.
  - An accordion with an empty question or no children shows the notice.
  - Changing `defaultOpen` remounts it, so the studio preview follows the setting.

## Shared UI primitives

`src/components/ui/`, generated by the shadcn CLI on Base UI. Import from the file, for example `@/components/ui/button`. In lessons, prefer the study component that wraps a primitive; use a primitive directly only when no study component fits.

| File | Exports | Wrapped by |
|---|---|---|
| `button.tsx` | `Button`, `buttonVariants` | `AppShell`, `CodeBlock`, `StudyQuiz`, practice buttons; also used directly on pages |
| `accordion.tsx` | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | `StudyAccordion` |
| `alert.tsx` | `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction` | `StudyCallout` |
| `card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | `StudyCard` |
| `table.tsx` | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` | `StudyTable` |
| `tabs.tsx` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `tabsListVariants` | `StudyTabs` |
| `dialog.tsx` | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogHeader`, `DialogFooter`, `DialogClose`, `DialogOverlay`, `DialogPortal` | `StudyFigure`; the studio's confirmation dialog |
| `popover.tsx` | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`, `PopoverHeader` | `StudyTerm` |
| `sheet.tsx` | `Sheet`, `SheetTrigger`, `SheetContent`, `SheetTitle`, `SheetDescription`, `SheetHeader`, `SheetFooter`, `SheetClose` | `AppShell` (mobile navigation) |

**Button**: `variant`: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link` (default `default`). `size`: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg` (default `default`).

```tsx
<Button variant="outline" size="sm" onClick={toggle}>Reveal output</Button>
```

Notes:

- These are Base UI primitives, not Radix: the accordion takes array values, and custom elements are passed with `render={<… />}` instead of `asChild`.
- Treat these files as generated. Restyle through the wrapping study component rather than editing them.
- One deliberate local change: `AccordionTrigger` in `accordion.tsx` takes `headerRender`, passed to Base UI's `Accordion.Header` `render`, so `StudyAccordion` can set its heading level. Without it the header stays an `h3`. Re-apply it if the file is regenerated.

## Known limitations

- `StudyAccordion` keeps the height animation of the underlying primitive (removed under reduced motion).
- `StudyChart` hover read-outs are not reachable by keyboard; the data table is.
- `StudyFigure` image mode shrinks wide images on small screens; use `zoomable` for detail.
- `StudyCodeRunner` cannot run code in this project until an execution service is connected.
