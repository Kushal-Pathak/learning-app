import { LessonNavigation, PageHeader } from "@/components/layout";
import { CodeBlock, StudyCard } from "@/components/learning";

import { adjacentPages, course, type Lesson } from "./course";
import { headingClass } from "./lessons/typography";

export type LessonPageProps = {
  lesson: Lesson;
};

/**
 * Every lesson's layout: page header, introduction card, an optional example
 * program, then the lesson's own body and previous / next links.
 */
export function LessonPage({ lesson }: LessonPageProps) {
  return (
    <>
      <PageHeader
        title={lesson.title}
        description={lesson.description}
        eyebrow={`TOPIC ${lesson.topic}`}
        breadcrumbs={[
          {
            label: course.title,
            href: course.overviewHref,
          },
          {
            label: `Unit ${lesson.unit}`,
          },
          {
            label: lesson.title,
          },
        ]}
      />

      <div key={lesson.id} className="min-w-0 space-y-6">
        <StudyCard title={lesson.heading} description={lesson.body} />

        {lesson.code && (
          <section className="min-w-0 space-y-3">
            <h2 className={headingClass}>Example</h2>

            <CodeBlock
              language="c"
              filename="main.c"
              code={lesson.code}
              output={lesson.output}
            />
          </section>
        )}

        <lesson.Body />
      </div>

      <LessonNavigation {...adjacentPages(lesson.id)} />
    </>
  );
}
