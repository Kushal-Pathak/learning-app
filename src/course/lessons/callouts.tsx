import {
  StudyAccordion,
  StudyCallout,
  StudyCard,
  StudyQuiz,
} from "@/components/learning";

import { headingClass } from "./typography";
import { AdvancedCalloutExamples, CalloutExamples } from "./callout-examples";

/** Body of the "callouts" lesson, shown below its introduction and example. */
export function CalloutsLesson() {
  return (
    <>
      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>All callout variants</h2>

        <CalloutExamples />
      </section>

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>
          Custom and composable callouts
        </h2>

        <AdvancedCalloutExamples />
      </section>

      {/* Callout inside StudyCard */}

      <StudyCard
        title="Programming best practices"
        description={
          <StudyCallout variant="tip">
            Write readable code using consistent indentation and
            descriptive variable names.
          </StudyCallout>
        }
      />

      {/* Accordion inside callout */}

      <StudyCallout variant="exam" title="Practice question">
        <StudyAccordion question="Why are format specifiers important?">
          They allow formatted input and output functions to interpret
          and represent values appropriately.
        </StudyAccordion>
      </StudyCallout>

      {/* Quiz inside callout */}

      <StudyCallout
        variant="important"
        title="Test your understanding"
      >
        <StudyQuiz
          question="Which operator compares two values for equality?"
          options={[
            { id: "a", label: "=" },
            { id: "b", label: "==" },
            { id: "c", label: "!=" },
          ]}
          correctOptionId="b"
          explanation="The equality operator == checks whether two values are equal."
        />
      </StudyCallout>
    </>
  );
}
