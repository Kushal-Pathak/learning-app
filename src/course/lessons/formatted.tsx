import { useState } from "react";

import {
  CodeBlock,
  StudyAccordion,
  StudyCallout,
  StudyCard,
  StudyList,
  StudyQuiz,
} from "@/components/learning";
import { Button } from "@/components/ui/button";

import { headingClass, paragraphClass } from "./typography";
import { ComparisonTable, FormatSpecifierTable } from "./sample-tables";
import { CalloutExamples } from "./callout-examples";
import { RevisionQuestions } from "./revision-questions";
import { QuizQuestions } from "./quiz-questions";

/** Body of the "formatted" lesson, shown below its introduction and example. */
export function FormattedLesson() {
  // Controlled examples. Leaving the lesson unmounts it, which resets both.
  const [showOutput, setShowOutput] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);

  return (
    <>
      <StudyCallout variant="note" title="Before you begin">
        The functions <code>printf()</code> and <code>scanf()</code>{" "}
        are declared in the <code>&lt;stdio.h&gt;</code> header file.
      </StudyCallout>

      <StudyList
        title="Features of formatted I/O"
        items={[
          <>
            <strong>Format specifiers:</strong> Determine how values
            are interpreted or displayed.
          </>,
          <>
            <strong>Type conversions:</strong> Support different data
            types.
          </>,
          <>
            <strong>Formatting control:</strong> Control precision,
            width and alignment.
          </>,
        ]}
      />

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Common format specifiers</h2>

        <FormatSpecifierTable />
      </section>

      <StudyCallout variant="important">
        Format specifiers must match the types expected by the input
        or output function.
      </StudyCallout>

      <StudyList
        title="How to use printf()"
        type="ordered"
        items={[
          "Include the stdio.h header.",
          "Write the function call.",
          "Provide a format string.",
          "Choose suitable format specifiers.",
          "Provide the corresponding arguments.",
        ]}
      />

      {/* Code without output */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>General syntax</h2>

        <CodeBlock
          language="c"
          code={'printf("format string", arguments);'}
          showLineNumbers={false}
        />
      </section>

      {/* Multiline output */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Printing multiple values</h2>

        <CodeBlock
          language="c"
          code={`int age = 25;
float marks = 85.5f;

printf("Age: %d\\n", age);
printf("Marks: %.1f\\n", marks);`}
          output={`Age: 25
Marks: 85.5`}
        />
      </section>

      {/* Callout with nested code */}

      <StudyCallout
        variant="mistake"
        title="Forgetting the address operator"
      >
        <p>
          When reading an integer, scanf() requires a pointer to the
          destination variable.
        </p>

        <CodeBlock
          language="c"
          code={`int age;

// Incorrect
scanf("%d", age);

// Correct
scanf("%d", &age);`}
        />

        <p>The address operator provides the required pointer.</p>
      </StudyCallout>

      {/* Nested list */}

      <StudyList
        title="Types of I/O functions"
        type="ordered"
        items={[
          <>
            <strong>Formatted I/O</strong>

            <StudyList
              items={[<code>printf()</code>, <code>scanf()</code>]}
            />
          </>,
          <>
            <strong>Unformatted I/O</strong>

            <StudyList
              items={[
                <code>getchar()</code>,
                <code>putchar()</code>,
                <code>puts()</code>,
              ]}
            />
          </>,
        ]}
      />

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>
          Formatted vs. unformatted I/O
        </h2>

        <ComparisonTable />
      </section>

      {/* List inside StudyCard */}

      <StudyCard
        title="Common mistakes"
        description={
          <StudyList
            items={[
              "Incorrect format specifiers.",
              "Missing arguments.",
              "Incompatible data types.",
              "Incorrect destination pointers.",
            ]}
          />
        }
      />

      {/* Predict and reveal output */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Predict the output</h2>

        <p className={paragraphClass}>
          Calculate the result before revealing the output.
        </p>

        <CodeBlock
          language="c"
          code={`int x = 15;
int y = 4;

printf("%d", x % y);`}
          output="3"
          showOutput={showOutput}
        />

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowOutput((previous) => !previous)}
        >
          {showOutput ? "Hide output" : "Reveal output"}
        </Button>
      </section>

      {/* Revision accordions */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Revision questions</h2>

        <RevisionQuestions />
      </section>

      {/* Custom accordion labels */}

      <StudyAccordion
        question="Need a hint?"
        showLabel="Show hint"
        hideLabel="Hide hint"
        showAnswerLabel={false}
      >
        <StudyCallout variant="tip" showTitle={false}>
          A format specifier tells the function how a value should be
          interpreted or displayed.
        </StudyCallout>
      </StudyAccordion>

      {/* Controlled accordion */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Practice exercise</h2>

        <p className={paragraphClass}>
          Write a program to calculate the area of a rectangle.
        </p>

        <StudyAccordion
          question="View the solution"
          open={answerOpen}
          onOpenChange={setAnswerOpen}
          showLabel="Show solution"
          hideLabel="Hide solution"
          showAnswerLabel={false}
        >
          <CodeBlock
            language="c"
            code={`#include <stdio.h>

int main(void) {
    int length = 10;
    int width = 5;

    printf("Area = %d", length * width);

    return 0;
}`}
            output="Area = 50"
          />
        </StudyAccordion>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setAnswerOpen((previous) => !previous)}
        >
          {answerOpen ? "Close solution" : "Open solution"}
        </Button>
      </section>

      {/* MCQ showcase */}

      <section className="min-w-0 space-y-4">
        <h2 className={headingClass}>Check your understanding</h2>

        <QuizQuestions />
      </section>

      {/* Quiz inside accordion */}

      <StudyAccordion
        question="Ready for another challenge?"
        showLabel="Show question"
        hideLabel="Hide question"
        showAnswerLabel={false}
      >
        <StudyQuiz
          question={
            <>
              <p>Predict the output.</p>

              <CodeBlock
                language="c"
                code={'printf("%d", 10 / 3);'}
                showCopyButton={false}
                showLineNumbers={false}
              />
            </>
          }
          options={[
            { id: "a", label: "3.33" },
            { id: "b", label: "3" },
            { id: "c", label: "4" },
            { id: "d", label: "1" },
          ]}
          correctOptionId="b"
          explanation="Integer division discards the fractional part, producing 3."
        />
      </StudyAccordion>

      {/* Continued numbering */}

      <StudyList
        title="Additional practice questions"
        type="ordered"
        start={6}
        items={[
          "Explain the purpose of scanf().",
          "Write a program to calculate an average.",
          "Differentiate between %d and %f.",
        ]}
      />

      {/* All six StudyCallout variants */}

      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Important notes and tips</h2>

        <CalloutExamples />
      </section>

      <StudyCard
        title="Key takeaways"
        description={
          <StudyList
            items={[
              "Formatted I/O controls data representation.",
              "Format specifiers must match argument types.",
              "printf() displays formatted output.",
              "scanf() reads formatted input.",
            ]}
          />
        }
      />
    </>
  );
}
