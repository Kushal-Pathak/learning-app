import {
  CodeBlock,
  StudyCallout,
  StudyCard,
  StudyList,
  StudyQuiz,
} from "@/components/learning";

import { StandardStreamsTable } from "./sample-tables";

/** Multiple-choice questions, used by two lessons. */
export function QuizQuestions() {
  return (
    <div className="min-w-0 space-y-5">
      {/* Standard MCQ */}

      <StudyQuiz
        number={1}
        question="Which function displays formatted output?"
        options={[
          { id: "a", label: <code>scanf()</code> },
          { id: "b", label: <code>printf()</code> },
          { id: "c", label: <code>getchar()</code> },
          { id: "d", label: <code>fgets()</code> },
        ]}
        correctOptionId="b"
        explanation="printf() writes formatted output to the standard output stream."
      />

      {/* Code-based MCQ */}

      <StudyQuiz
        number={2}
        question={
          <>
            <p>What will be the output?</p>

            <CodeBlock
              language="c"
              code={'printf("%d", 17 % 5);'}
              showLineNumbers={false}
              showCopyButton={false}
            />
          </>
        }
        options={[
          { id: "a", label: "3" },
          { id: "b", label: "2" },
          { id: "c", label: "5" },
          { id: "d", label: "0" },
        ]}
        correctOptionId="b"
        explanation={
          <>
            <p>Dividing 17 by 5 gives a quotient of 3 and a remainder of 2.</p>

            <StudyList
              items={[
                "Dividend = 17",
                "Divisor = 5",
                "Quotient = 3",
                "Remainder = 2",
              ]}
            />

            <StudyCallout variant="important">
              The remainder operator % returns the remainder, not the quotient.
            </StudyCallout>
          </>
        }
      />

      {/* Table inside explanation */}

      <StudyQuiz
        number={3}
        question="Which stream is used for normal program output?"
        options={[
          { id: "a", label: "stdin" },
          { id: "b", label: "stdout" },
          { id: "c", label: "stderr" },
        ]}
        correctOptionId="b"
        explanation={
          <>
            <p>stdout is the standard output stream.</p>

            <StandardStreamsTable />
          </>
        }
      />

      {/* Long answer options */}

      <StudyQuiz
        number={4}
        question="Why is the address operator used when reading an integer using scanf()?"
        options={[
          {
            id: "a",
            label: "It converts an integer into a floating-point value.",
          },
          {
            id: "b",
            label: "It displays the memory address on the screen.",
          },
          {
            id: "c",
            label:
              "It provides the memory address where the converted input should be stored.",
          },
          {
            id: "d",
            label: "It increases the memory allocated to the variable.",
          },
        ]}
        correctOptionId="c"
        explanation={
          <>
            <p>scanf() requires a pointer to the destination object.</p>

            <CodeBlock
              language="c"
              code={`int age;
scanf("%d", &age);`}
            />

            <StudyCard
              title="Remember"
              description="The address operator obtains the memory address of a variable."
            />
          </>
        }
      />

      {/* Formatting question */}

      <StudyQuiz
        number={5}
        question="Which format specifier displays two digits after the decimal point?"
        options={[
          { id: "a", label: <code>%2f</code> },
          { id: "b", label: <code>%.2f</code> },
          { id: "c", label: <code>%d</code> },
          { id: "d", label: <code>%f2</code> },
        ]}
        correctOptionId="b"
        explanation={
          <>
            <p>
              The precision .2 specifies two digits after the decimal point for
              the f conversion.
            </p>

            <CodeBlock
              language="c"
              code={'printf("%.2f", 3.14159);'}
              output="3.14"
            />
          </>
        }
      />

      {/* Retry disabled */}

      <StudyQuiz
        number={6}
        question="Which header file declares printf()?"
        options={[
          {
            id: "a",
            label: <code>{"<stdio.h>"}</code>,
          },
          {
            id: "b",
            label: <code>{"<stdlib.h>"}</code>,
          },
        ]}
        correctOptionId="a"
        explanation="The stdio.h header declares standard input and output functions."
        allowRetry={false}
      />
    </div>
  );
}
