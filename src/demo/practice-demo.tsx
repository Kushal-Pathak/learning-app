import { useState } from "react";

import {
  CodeBlock,
  StudyAccordion,
  StudyCallout,
  StudyChecklist,
  StudyFillBlank,
  StudyFlashcard,
  StudyFormula,
  StudyHeading,
  StudyMatching,
  StudyParagraph,
  StudyQuiz,
  StudyReorder,
} from "@/components/learning";

import { Button } from "@/components/ui/button";

const revisionItems = [
  { id: "streams", label: "I can name the three standard streams." },
  {
    id: "specifiers",
    label: (
      <>
        I can choose between <code>%d</code>, <code>%f</code>, <code>%c</code>{" "}
        and <code>%s</code>.
      </>
    ),
  },
  { id: "address", label: "I can explain why scanf() needs an address." },
  { id: "program", label: "I can write a program that reads and prints a value." },
];

/** Showcase: accordion, quiz, fill-in, flashcards, matching, reorder, checklist. */
export function PracticeDemo() {
  // Controlled examples: the page owns the state.
  const [cardRevealed, setCardRevealed] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(["streams"]);
  const [lastResult, setLastResult] = useState("Not answered yet.");

  return (
    <>
      <StudyCallout variant="note">
        These activities are for practice. Answers are checked in your browser
        and nothing is saved or sent anywhere.
      </StudyCallout>

      {/* ----- StudyAccordion and StudyQuiz ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Reveal and multiple choice</StudyHeading>

        <StudyAccordion number={1} question="What does the & operator do in scanf()?">
          <p>
            It gives <code>scanf()</code> the address of the variable, so the
            function knows where to store the value it reads.
          </p>
        </StudyAccordion>

        <StudyQuiz
          number={1}
          question="Which stream does printf() write to?"
          options={[
            { id: "a", label: "stdin" },
            { id: "b", label: "stdout" },
            { id: "c", label: "stderr" },
          ]}
          correctOptionId="b"
          explanation="printf() writes formatted output to the standard output stream, stdout."
        />

        <StudyQuiz
          number={2}
          question="Which header declares scanf()?"
          options={[
            { id: "a", label: <code>{"<stdio.h>"}</code> },
            { id: "b", label: <code>{"<math.h>"}</code> },
          ]}
          correctOptionId="a"
          explanation="Standard input and output functions are declared in stdio.h."
        />

        {/* Composite: an accordion that contains an interactive quiz */}

        <StudyAccordion
          question="Want one more question?"
          showLabel="Show question"
          hideLabel="Hide question"
          showAnswerLabel={false}
        >
          <StudyQuiz
            question="What does printf(&quot;%d&quot;, 7 / 2) print?"
            options={[
              { id: "a", label: "3.5" },
              { id: "b", label: "3" },
              { id: "c", label: "4" },
            ]}
            correctOptionId="b"
            explanation="Both operands are integers, so the division discards the fractional part."
          />
        </StudyAccordion>
      </section>

      {/* ----- StudyFillBlank ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Fill in the blank</StudyHeading>

        <StudyFillBlank
          number={1}
          question="The standard input stream in C is called ______."
          acceptedAnswers={["stdin"]}
          explanation="stdin is the standard input stream. It is usually connected to the keyboard."
          onSubmit={(result) =>
            setLastResult(
              `"${result.response}" was ${result.isCorrect ? "correct" : "incorrect"}.`,
            )
          }
        />

        <StudyParagraph>
          Result reported to the page by the question above:{" "}
          <strong>{lastResult}</strong>
        </StudyParagraph>

        <StudyFillBlank
          number={2}
          question={
            <>
              <p>Complete the call so that it prints the value of total.</p>

              <CodeBlock
                language="c"
                code={'______("%d", total);'}
                showLineNumbers={false}
                showCopyButton={false}
              />
            </>
          }
          acceptedAnswers={["printf"]}
          caseSensitive
          placeholder="Function name"
          explanation="C is case-sensitive: the function is printf, so Printf or PRINTF would not compile."
        />

        <StudyFillBlank
          number={3}
          question="What is the SI base unit of length?"
          acceptedAnswers={["metre", "meter"]}
          explanation="The metre (spelled meter in American English) is the SI base unit of length."
          allowRetry={false}
        />
      </section>

      {/* ----- StudyFlashcard ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Flashcards</StudyHeading>

        <StudyFlashcard
          front="What is a variable?"
          back="A named location in memory that stores a value of a particular type. The value can change while the program runs."
        />

        <StudyFlashcard
          front="State the formula for the mean of n values."
          back={
            <>
              <StudyFormula latex="\bar{x} = \frac{x_1 + x_2 + \dots + x_n}{n}" />

              <p>Add all the values, then divide by the number of values.</p>
            </>
          }
        />

        <StudyFlashcard
          front="Which operator gives the remainder of an integer division?"
          back={
            <>
              The modulus operator <code>%</code>. For example,{" "}
              <code>17 % 5</code> is 2.
            </>
          }
          revealed={cardRevealed}
          onRevealedChange={setCardRevealed}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCardRevealed((previous) => !previous)}
          >
            {cardRevealed ? "Hide from outside" : "Reveal from outside"}
          </Button>

          <StudyParagraph>
            The last card is controlled by the page: this button and the
            card&apos;s own button change the same state.
          </StudyParagraph>
        </div>
      </section>

      {/* ----- StudyMatching ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Matching</StudyHeading>

        <StudyMatching
          number={1}
          question="Match each standard stream with its purpose."
          pairs={[
            {
              id: "stdin",
              prompt: <code>stdin</code>,
              match: "Supplies input to the program",
            },
            {
              id: "stdout",
              prompt: <code>stdout</code>,
              match: "Receives the program's normal output",
            },
            {
              id: "stderr",
              prompt: <code>stderr</code>,
              match: "Receives error and diagnostic messages",
            },
          ]}
          explanation="All three streams are opened automatically when a C program starts."
        />
      </section>

      {/* ----- StudyReorder ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Put in order</StudyHeading>

        <StudyReorder
          number={1}
          question="Arrange the stages from source code to a running C program."
          items={[
            { id: "write", content: "Write the source code in a .c file" },
            {
              id: "preprocess",
              content: "The preprocessor handles #include and #define",
            },
            {
              id: "compile",
              content: "The compiler translates the code into object code",
            },
            {
              id: "link",
              content: "The linker combines object code with libraries",
            },
            { id: "run", content: "The operating system loads and runs the executable" },
          ]}
          explanation="Each stage uses the result of the previous one, so the order cannot change."
        />
      </section>

      {/* ----- StudyChecklist ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Checklists</StudyHeading>

        <StudyChecklist
          title="Before the exam (keeps its own state)"
          items={revisionItems}
          defaultCheckedIds={["streams", "specifiers"]}
        />

        <StudyChecklist
          title="Controlled by the page"
          items={revisionItems}
          checkedIds={checkedIds}
          onCheckedChange={setCheckedIds}
          showProgress={false}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => setCheckedIds([])}>
            Clear all
          </Button>

          <StudyParagraph>
            Checked ids: <code>{checkedIds.join(", ") || "none"}</code>
          </StudyParagraph>
        </div>
      </section>
    </>
  );
}
