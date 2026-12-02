import {
  CodeBlock,
  StudyAccordion,
  StudyCallout,
  StudyCard,
  StudyList,
} from "@/components/learning";

import { ComparisonTable, StandardStreamsTable } from "./sample-tables";

/** Reveal-answer revision questions, used by two lessons. */
export function RevisionQuestions() {
  return (
    <div className="min-w-0 space-y-2.5">
      <StudyAccordion number={1} question="What is a stream in C?">
        A stream is a logical sequence of data flowing between a program and a
        source or destination.
      </StudyAccordion>

      <StudyAccordion number={2} question="Explain the three standard streams.">
        <StandardStreamsTable />

        <StudyCallout variant="note">
          Standard streams are not limited to keyboards and screens. They can
          also be redirected.
        </StudyCallout>
      </StudyAccordion>

      <StudyAccordion
        number={3}
        question="Write a program to add two integers."
      >
        <CodeBlock
          language="c"
          filename="main.c"
          code={`#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;

    printf("Sum = %d", a + b);

    return 0;
}`}
          output="Sum = 30"
        />

        <StudyList
          type="ordered"
          items={[
            "Declare two integer variables.",
            "Add the values.",
            "Display the result.",
          ]}
        />
      </StudyAccordion>

      <StudyAccordion
        number={4}
        question="Differentiate between formatted and unformatted I/O."
      >
        <ComparisonTable />

        <StudyCard
          title="Key difference"
          description="Formatted I/O provides formatting and type conversions, whereas unformatted I/O directly handles characters or strings."
        />
      </StudyAccordion>

      <StudyAccordion
        number={5}
        question="Why is the address operator used with scanf()?"
      >
        <p>
          The address operator provides the memory address where scanf() should
          store the converted input value.
        </p>

        <CodeBlock
          language="c"
          code={`int age;
scanf("%d", &age);`}
        />

        <StudyCallout variant="warning">
          Passing an integer value instead of the required destination pointer
          can cause undefined behavior.
        </StudyCallout>
      </StudyAccordion>
    </div>
  );
}
