import { ChevronRight } from 'lucide-react';
import { StudyLink } from './study-link';
import type { Navigate } from './types';

export type Breadcrumb = { label: string; href?: string };
export type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  breadcrumbs?: readonly Breadcrumb[];
  navigate?: Navigate;
};

export function PageHeader({ title, description, eyebrow, breadcrumbs = [], navigate }: PageHeaderProps) {
  return (
    <header className="mb-6">
      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-6 text-xs leading-relaxed text-[color:var(--study-muted)]">
          <ol className="flex flex-wrap items-center gap-1.5">
            {breadcrumbs.map((crumb, index) => (
              <li key={index} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && <ChevronRight aria-hidden="true" className="size-3 shrink-0" />}
                {index === breadcrumbs.length - 1 ? (
                  <span aria-current="page" className="text-[color:var(--study-heading)] [overflow-wrap:anywhere]">{crumb.label}</span>
                ) : crumb.href ? (
                  <StudyLink href={crumb.href} navigate={navigate} className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-[var(--study-accent)] [overflow-wrap:anywhere]">{crumb.label}</StudyLink>
                ) : <span className="[overflow-wrap:anywhere]">{crumb.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="mb-2 text-xs font-semibold text-[color:var(--study-muted)]">{eyebrow}</p>}
      <h1 className="m-0 text-[26px] font-bold leading-tight tracking-[-0.8px] text-[color:var(--study-heading)] md:text-[30px] [overflow-wrap:anywhere]">{title}</h1>
      {description && <p className="mt-2.5 text-[15px] leading-[1.75] text-[color:var(--study-description)]">{description}</p>}
    </header>
  );
}
