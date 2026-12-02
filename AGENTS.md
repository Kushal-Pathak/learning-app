# AGENTS.md

Instructions for coding agents working in this repository: a client-side learning platform built with React, TypeScript, Vite, Tailwind CSS v4 and shadcn/ui on Base UI.

## Read first

Consult the document that covers your task before writing code. They are the source of truth; do not restate or contradict them.

| Document | Read it when you |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | add files, pages, routes, state, dependencies, or change structure |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | write or change any UI or CSS |
| [docs/COMPONENTS.md](docs/COMPONENTS.md) | need a component, or change a component's props or behaviour |

## Commands

```bash
npm run dev      # development server
npm run lint     # ESLint
npm test         # Vitest unit tests
npm run build    # type check (tsc -b) + production build
```

## How to work

**Reuse before you build.** Check the quick reference in `docs/COMPONENTS.md`, then `src/components/learning/` (including `authoring.ts`, `hooks.ts`, `shared-parts.tsx`) and `src/components/ui/`. Extend or compose what exists. Create something new only when nothing fits, and say why.

**Keep it simple.** Solve the task in front of you with the least code that is correct and readable. No speculative abstractions, configuration options, wrappers or optimizations nobody asked for.

**Stay inside the architecture.**

- Put files where `docs/ARCHITECTURE.md` says they belong. Kebab-case filenames, PascalCase components, exported prop types, exports through the folder's `index.ts`.
- Respect the dependency direction: pages and demos → `layout/` and `learning/` → `ui/`. Components never import from `App.tsx` or `src/demo/`.
- Treat `src/components/ui/` as generated shadcn code. Restyle through the wrapping study component.
- State stays local. Do not add a router, global store, backend, persistence or analytics as a side effect of another change.

**Write type-safe code.** No `any`, no unjustified type assertions or non-null assertions, no disabled lint rules or weakened TypeScript settings to get a green build.

**Keep the UI consistent.**

- Use the tokens, type scale, radii and spacing in `docs/DESIGN_SYSTEM.md`. No hard-coded colours.
- Every change must work from 320px to desktop, in light and dark themes, without page-level horizontal scrolling.
- Use native elements with accessible names and visible focus. Never signal state by colour alone.
- Revealed content appears in normal flow: no height animation, no automatic scrolling.
- Component roots set no margin (the stylesheets are unlayered and would override spacing utilities).

**Make it reliable.** Handle empty data, invalid configuration, long text, missing media and failed operations. Invalid author-supplied configuration shows the local authoring notice; it must not crash the page. Interactive collections need stable, unique IDs. Callbacks never fire on mount.

**Keep it secure.**

- Render content with React. Do not add `dangerouslySetInnerHTML`, `eval` or `new Function`.
- Pass author-supplied URLs through `isSafeUrl`. Embeds use the provider allowlist only.
- Never execute learner code in the page, and never fake program output.
- No secrets in client code. No network requests, tracking or storage of learner data from components.

**Add dependencies rarely.** Prefer native HTML, existing packages and existing components. If a new library is truly needed, check its licence, size and maintenance, explain the reason, and use npm (keep the single `package-lock.json`).

**Change only what the task needs.** Preserve existing behaviour and public props. No unrelated refactors, renames or reformatting. If you find a separate problem, report it instead of fixing it silently.

**Fix causes, not symptoms.** Reproduce the problem, find why it happens, and fix that. Do not hide it with a workaround, a suppressed error or a skipped test. If you measure something (layout, scroll position, contrast), report the measurement.

**Document what is not obvious.** Comment the reason for a non-obvious decision, not what the code does. When you change architecture, a component's props or behaviour, or a design rule, update the matching document in `docs/` in the same change.

## Before you say a task is done

1. Run `npm run lint`, `npm test` and `npm run build`. All three must pass.
2. Add or update tests in `src/components/learning/__tests__/` for changed behaviour.
3. For UI changes, check the result in a browser at mobile and desktop widths in both themes. If you could not, say so.
4. Report honestly: what you changed, what you verified, what failed, and what you did not verify. Never claim a check passed that you did not run.

## Git

- Do not commit, push, amend, rebase, reset, or delete files or branches unless the user asks.
- Leave uncommitted work that is not yours untouched.
- Commit messages follow the existing style: a conventional prefix and a short description of the change, for example `feat: add row headers to StudyTable` or `fix: keep focus on the moved item in StudyReorder`.
