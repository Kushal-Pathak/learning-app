import {
  StudyAccordion,
  StudyCallout,
  StudyList,
  StudyQuiz,
} from "@/components/learning";

import { StandardStreamsTable } from "./sample-tables";

/** Body of the "streams" lesson, shown below its introduction and example. */
export function StreamsLesson() {
  return (
    <>
      <StudyList
        title="Standard streams"
        items={[
          <code>stdin</code>,
          <code>stdout</code>,
          <code>stderr</code>,
        ]}
      />

      <StandardStreamsTable />

      <StudyCallout variant="important">
        A stream is an abstraction. It is not necessarily connected
        directly to a physical device.
      </StudyCallout>

      <StudyList
        title="How input works"
        type="ordered"
        items={[
          "The user enters data.",
          "Data becomes available through stdin.",
          "An input function reads the data.",
          "The converted value is stored in memory.",
          "The program processes the value.",
        ]}
      />

      <StudyAccordion question="Can streams be connected to files?">
        Yes. Standard streams can be redirected to files, pipes and
        other sources or destinations.
      </StudyAccordion>

      <StudyQuiz
        question="Which stream receives standard input?"
        options={[
          { id: "a", label: "stdout" },
          { id: "b", label: "stdin" },
          { id: "c", label: "stderr" },
        ]}
        correctOptionId="b"
        explanation="stdin is the standard input stream."
      />
    </>
  );
}
