import { useState, type ReactNode } from 'react';
import { BookOpen, Menu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { CourseSidebar } from './course-sidebar';
import { StudyLink } from './study-link';
import type { Course, Navigate, Theme } from './types';

export type AppShellProps = {
  brand?: string;
  course: Course;
  activeTopicId?: string;
  overviewActive?: boolean;
  studentName?: string;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  navigate?: Navigate;
  children: ReactNode;
};

export function AppShell({ brand = 'Learn', course, activeTopicId, overviewActive, studentName,
  theme, onThemeChange, navigate, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarProps = { course, activeTopicId, overviewActive, navigate };

  return (
    <div className="min-h-dvh bg-[var(--study-surface)] font-sans text-[color:var(--study-heading)]">
      <a href="#main-content" className="sr-only z-[60] rounded-md bg-[var(--study-surface)] p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to lesson content</a>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[var(--study-border)] bg-[var(--study-surface)] px-3 md:gap-4 md:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger aria-label="Open course navigation" className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[color:var(--study-heading)] hover:bg-[var(--study-hover)] focus-visible:outline-2 focus-visible:outline-[var(--study-accent)] lg:hidden">
            <Menu className="size-5" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="left" className="flex h-dvh w-[min(280px,90vw)] flex-col gap-0 overflow-hidden border-[var(--study-border)] bg-[var(--study-sidebar)] p-0 text-[color:var(--study-heading)] sm:max-w-[280px]">
            <div className="border-b border-[var(--study-border)] px-4 py-4 pr-12">
              <SheetTitle className="text-base font-bold text-[color:var(--study-heading)]">Course navigation</SheetTitle>
              <SheetDescription className="sr-only">Choose a unit or topic to study.</SheetDescription>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <CourseSidebar {...sidebarProps} onFollow={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <StudyLink href={course.overviewHref} navigate={navigate} className="flex min-w-0 shrink-0 items-center gap-2 rounded-sm text-base font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-[var(--study-accent)]">
          <BookOpen className="size-5 shrink-0 text-[color:var(--study-accent)]" aria-hidden="true" />
          <span className="max-w-28 truncate sm:max-w-48">{brand}</span>
        </StudyLink>
        <span className="hidden min-w-0 truncate border-l border-[var(--study-border)] pl-4 text-sm text-[color:var(--study-muted)] md:block">{course.title}</span>
        <div className="ml-auto flex min-w-0 items-center gap-3">
          {studentName && <span className="hidden max-w-40 truncate text-sm text-[color:var(--study-description)] sm:block" title={studentName}>{studentName}</span>}
          <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0 hover:bg-[var(--study-hover)]"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
          </Button>
        </div>
      </header>
      <div className="flex min-w-0">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[260px] shrink-0 self-start overflow-y-auto overscroll-contain border-r border-[var(--study-border)] bg-[var(--study-sidebar)] lg:block">
          <CourseSidebar {...sidebarProps} />
        </aside>
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 md:px-6 md:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-[800px]">
            {children}
            <footer className="mt-10 text-center text-xs text-[color:var(--study-muted)]">{brand} · Built for students</footer>
          </div>
        </main>
      </div>
    </div>
  );
}
