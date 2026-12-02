import {
  StudyCallout,
} from "@/components/learning";

import { RevisionQuestions } from "./revision-questions";

/** Body of the "revision" lesson, shown below its introduction and example. */
export function RevisionLesson() {
  return (
    <>
      <StudyCallout variant="exam">
        Attempt each question without looking at its answer first.
      </StudyCallout>

      <RevisionQuestions />
    </>
  );
}
