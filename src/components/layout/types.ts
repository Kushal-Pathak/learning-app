export type LessonLink = {
  id: string;
  title: string;
  href: string;
};

export type CourseUnit = {
  id: string;
  number: string;
  title: string;
  topics: readonly LessonLink[];
};

export type Course = {
  title: string;
  subtitle?: string;
  overviewHref: string;
  units: readonly CourseUnit[];
};

export type Theme = 'light' | 'dark';
/** Optional client-side router adapter; omit to use normal browser links. */
export type Navigate = (href: string) => void;
