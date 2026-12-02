import { LessonNavigation, PageHeader } from "@/components/layout";
import {
  StudyAccordion,
  StudyCallout,
  StudyCard,
  StudyHeading,
  StudyLink,
  StudyList,
  StudyParagraph,
  StudyTable,
} from "@/components/learning";

import { allPages, showcasePages, syllabusUnits } from "./course";

/** Course overview: introduction, units with their topics, and the showcase index. */
export function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Course overview"
        description="Explore the syllabus and learn C programming at your own pace."
      />

      <div className="min-w-0 space-y-6">
        <StudyCard
          title="About this course"
          description="Learn C programming through explanations, examples, tables, revision questions and interactive quizzes."
        />

        <StudyCallout variant="tip">
          Study each topic in sequence and attempt the practice questions
          before revealing their answers.
        </StudyCallout>

        <StudyList
          title="Learning objectives"
          items={[
            "Understand programming concepts.",
            "Write and execute C programs.",
            "Understand input and output.",
            "Develop problem-solving skills.",
          ]}
        />

        {syllabusUnits.map((unit) => (
          <StudyCard
            key={unit.id}
            title={`Unit ${unit.number} · ${unit.title}`}
            description={
              <StudyList
                items={unit.topics.map((topic) => (
                  <a key={topic.id} href={topic.href}>
                    {topic.title}
                  </a>
                ))}
              />
            }
          />
        ))}

        <StudyAccordion
          question="How should I use this platform?"
          defaultOpen
          showAnswerLabel={false}
          showLabel="Show guide"
          hideLabel="Hide guide"
        >
          <StudyList
            type="ordered"
            items={[
              "Select a topic.",
              "Read the explanation.",
              "Study the examples.",
              "Attempt the questions.",
              "Review your answers.",
            ]}
          />
        </StudyAccordion>

        {/* Index of every component and the page that demonstrates it */}

        <section className="min-w-0 space-y-3">
          <StudyHeading id="component-index">Component showcase</StudyHeading>

          <StudyParagraph>
            These demo pages show every learning component. They are not
            part of the syllabus. The original components are also used
            throughout the lesson{" "}
            <StudyLink href="#formatted">
              Formatted input and output
            </StudyLink>
            .
          </StudyParagraph>

          <StudyTable
            headers={["Demo page", "Components shown"]}
            rows={showcasePages.map((entry) => [
              <StudyLink href={entry.href}>{entry.title}</StudyLink>,
              entry.components.join(", "),
            ])}
            ariaLabel="Component showcase index"
          />
        </section>

        <LessonNavigation next={allPages[0]} />
      </div>
    </>
  );
}
