import {
  StudyCallout,
} from "@/components/learning";

import { QuizQuestions } from "./quiz-questions";

/** Body of the "quiz" lesson, shown below its introduction and example. */
export function QuizLesson() {
  return (
    <>
      <StudyCallout variant="tip">
        Read the explanation even if your selected answer is correct.
      </StudyCallout>

      <QuizQuestions />
    </>
  );
}
