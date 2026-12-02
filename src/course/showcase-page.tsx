import { LessonNavigation, PageHeader } from "@/components/layout";

import { adjacentPages, course, type Showcase } from "./course";

export type ShowcasePageProps = {
  showcase: Showcase;
};

/** A component showcase page: header, the demo, and previous / next links. */
export function ShowcasePage({ showcase }: ShowcasePageProps) {
  return (
    <>
      <PageHeader
        title={showcase.title}
        description={showcase.description}
        eyebrow="COMPONENT SHOWCASE"
        breadcrumbs={[
          {
            label: course.title,
            href: course.overviewHref,
          },
          {
            label: "Component showcase",
          },
          {
            label: showcase.title,
          },
        ]}
      />

      <div key={showcase.id} className="min-w-0 space-y-8">
        <showcase.Demo />
      </div>

      <LessonNavigation {...adjacentPages(showcase.id)} />
    </>
  );
}
