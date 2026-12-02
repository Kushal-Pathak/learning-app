# Learning App

A browser-based learning platform with a library of reusable study components. The sample course is C programming; the components work for any subject.

## Features

- Course shell with sidebar navigation, breadcrumbs, previous / next links, and light and dark themes
- Content components: headings, cards, callouts, lists, steps, tables, code blocks, formulas, figures, charts, video, timelines, tabs and worked examples
- Practice components: multiple choice, fill in the blank, flashcards, matching, ordering, checklists and reveal-on-demand answers
- Content studio at `/studio/` (proof of concept): write study cards, preview them, keep a draft in the browser, and export or import them as JSON that the app renders
- Responsive from 320px to desktop, keyboard accessible
- Runs entirely in the browser: no backend, accounts or tracking

Running learner code is not available: the code editor component needs an execution service that this project does not include.

## Tech Stack

React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui on Base UI, Lucide icons, KaTeX, highlight.js, Vitest.

## Getting Started

Prerequisites: Node.js 22.12 or newer, and npm.

```bash
npm install
npm run dev
```

Then open the address printed in the terminal (by default http://localhost:5173). The studio is at `/studio/` on the same address.

No environment variables are required.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests |

## Project Structure

```
studio/index.html      Studio page entry
src/
  App.tsx              Theme and hash routing
  course/              Sample course: page list, page layouts, one module per lesson
  components/
    layout/            App shell, sidebar, page header, lesson navigation, theme
    learning/          Study components and their tests
    ui/                shadcn/ui primitives
  content/             Content engine: JSON document validation and rendering
  studio/              Content studio (authoring)
  demo/                Component showcase pages and sample content
  styles/              Design tokens and component styles
docs/                  Project documentation
```

Import from `src/` with the `@/` alias:

```tsx
import { StudyQuiz } from "@/components/learning";
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): structure, routing, state, and how to extend the app
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): colours, typography, spacing and UI conventions
- [docs/COMPONENTS.md](docs/COMPONENTS.md): every component with its props and examples
- [AGENTS.md](AGENTS.md): rules for coding agents working in this repository

Live demos of every component are in the app, under "Component showcase (demo)" in the sidebar.
