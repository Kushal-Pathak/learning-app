# React TS Tailwind shadcn Starter

A minimal, preconfigured React starter repository with TypeScript, Vite, Tailwind CSS and shadcn/ui. Follow the steps below to create an independent project without repeating the initial setup.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS v4
- shadcn/ui (Base UI + Nova)
- Lucide Icons
- ESLint

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Kushal-Pathak/react-ts-tailwind-shadcn-starter.git my-app
cd my-app
```

### 2. Remove the original Git history and remote

macOS/Linux:

```bash
rm -rf .git
```

Windows (PowerShell):

```powershell
Remove-Item -Recurse -Force .git
```

### 3. Initialize a new Git repository

```bash
git init -b main
```

### 4. Rename the project

```bash
npm pkg set name="my-app"
```

### 5. Install dependencies

```bash
npm install
```

### 6. Start the development server

```bash
npm run dev
```

Open http://localhost:5173 and start coding.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run lint` | Check code quality |
| `npm test` | Run unit tests |
| `npm run preview` | Preview production build |

## Learning Components

This project includes a library of reusable study components (headings, figures, formulas, tabs, worked examples, quizzes, flashcards, charts and more) in `src/components/learning/`.

- Documentation: [docs/study-components.md](docs/study-components.md)
- Live demos: run `npm run dev` and open the "Component showcase (demo)" unit in the sidebar
- Tests: `npm test`

## Adding shadcn/ui Components

```bash
npx shadcn@latest add button card dialog
```

## Path Aliases

Use `@/` to import files from the `src/` directory.

```tsx
import { Button } from "@/components/ui/button";
```