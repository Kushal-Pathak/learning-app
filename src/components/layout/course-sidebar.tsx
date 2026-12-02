import { useState } from 'react';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StudyLink } from './study-link';
import type { Course, CourseUnit, Navigate } from './types';

const navClass = 'flex min-h-10 w-full min-w-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm leading-snug text-[color:var(--study-description)] hover:bg-[var(--study-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--study-accent)]';
const activeClass = 'bg-[var(--study-accent-bg)] font-semibold text-[color:var(--study-accent)] hover:bg-[var(--study-accent-bg)]';

export type CourseSidebarProps = {
  course: Course;
  activeTopicId?: string;
  overviewActive?: boolean;
  navigate?: Navigate;
  onFollow?: () => void;
};

function UnitSection({ unit, activeTopicId, active, navigate, onFollow }: {
  unit: CourseUnit;
  activeTopicId?: string;
  active: boolean;
  navigate?: Navigate;
  onFollow?: () => void;
}) {
  const [open, setOpen] = useState(active);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className={cn(navClass, 'font-semibold', active && 'text-[color:var(--study-heading)]')}>
        <span className="shrink-0 text-xs font-medium text-[color:var(--study-muted)]">{unit.number}</span>
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{unit.title}</span>
        <ChevronDown aria-hidden="true" className={cn('size-4 shrink-0', !open && '-rotate-90')} />
      </button>
      {open && (
        <ul className="my-1 ml-5 space-y-1 border-l border-[var(--study-border)] pl-2">
          {unit.topics.map((topic) => (
            <li key={topic.id}>
              <StudyLink href={topic.href} navigate={navigate} onFollow={onFollow}
                aria-current={topic.id === activeTopicId ? 'page' : undefined}
                className={cn(navClass, 'text-[13px] [overflow-wrap:anywhere]', topic.id === activeTopicId && activeClass)}>
                {topic.title}
              </StudyLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function CourseSidebar({ course, activeTopicId, overviewActive = false, navigate, onFollow }: CourseSidebarProps) {
  return (
    <nav aria-label="Course navigation" className="min-w-0 p-4">
      <div className="mb-5 px-3">
        <p className="mb-1 text-xs text-[color:var(--study-muted)]">Current course</p>
        <p className="text-base font-bold text-[color:var(--study-heading)] [overflow-wrap:anywhere]">{course.title}</p>
        {course.subtitle && <p className="mt-1 text-xs text-[color:var(--study-muted)]">{course.subtitle}</p>}
      </div>
      <StudyLink href={course.overviewHref} navigate={navigate} onFollow={onFollow}
        aria-current={overviewActive ? 'page' : undefined} className={cn(navClass, overviewActive && activeClass)}>
        <LayoutGrid className="size-4 shrink-0" aria-hidden="true" /> Course overview
      </StudyLink>
      <div className="my-4 border-t border-[var(--study-border)]" />
      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-[color:var(--study-muted)]">Course contents</p>
      <ul className="space-y-1">
        {course.units.map((unit) => {
          const active = unit.topics.some((topic) => topic.id === activeTopicId);
          // Remount on entering/leaving a unit so the current unit opens automatically.
          return <UnitSection key={`${unit.id}:${active}`} unit={unit} active={active}
            activeTopicId={activeTopicId} navigate={navigate} onFollow={onFollow} />;
        })}
      </ul>
    </nav>
  );
}
