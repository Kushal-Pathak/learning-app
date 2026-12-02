import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StudyLink } from './study-link';
import type { LessonLink, Navigate } from './types';

export type LessonNavigationProps = { previous?: LessonLink; next?: LessonLink; navigate?: Navigate };
const base = 'flex min-h-12 min-w-0 max-w-full items-center gap-2 rounded-[7px] border px-2.5 py-2 text-sm transition-colors md:gap-2.5 md:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--study-accent)]';

export function LessonNavigation({ previous, next, navigate }: LessonNavigationProps) {
  if (!previous && !next) return null;
  return (
    <nav aria-label="Lesson navigation" className="mt-7 grid grid-cols-2 items-stretch gap-2 border-t border-[var(--study-border)] pt-4 md:gap-3 md:pt-5">
      {previous ? (
        <StudyLink href={previous.href} navigate={navigate} rel="prev"
          className={cn(base, 'col-start-1 justify-self-start border-[var(--study-button-border)] bg-[var(--study-surface)] text-[color:var(--study-heading)] hover:border-[var(--study-muted)] hover:bg-[var(--study-hover)]')}>
          <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
          <span className="flex min-w-0 flex-col gap-0.5 text-left">
            <span className="text-[11px] font-medium text-[color:var(--study-muted)]">Previous</span>
            <span className="text-xs font-semibold leading-snug md:text-[13px] [overflow-wrap:anywhere]">{previous.title}</span>
          </span>
        </StudyLink>
      ) : <span aria-hidden="true" />}
      {next && (
        <StudyLink href={next.href} navigate={navigate} rel="next"
          className={cn(base, 'col-start-2 justify-self-end border-[var(--study-accent-border)] bg-[var(--study-accent-bg)] text-[color:var(--study-accent)] hover:border-[var(--study-accent)]')}>
          <span className="flex min-w-0 flex-col gap-0.5 text-right">
            <span className="text-[11px] font-medium">Next</span>
            <span className="text-xs font-semibold leading-snug md:text-[13px] [overflow-wrap:anywhere]">{next.title}</span>
          </span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </StudyLink>
      )}
    </nav>
  );
}
