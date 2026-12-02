import {
  CodeBlock,
  StudyCallout,
  StudyExample,
  StudyFigure,
  StudyFillBlank,
  StudyFormula,
  StudyHeading,
  StudyInlineCode,
  StudyParagraph,
  StudySteps,
  StudyTable,
  StudyTabs,
  StudyTerm,
  StudyVideo,
} from "@/components/learning";

import compilationStages from "@/assets/demo/compilation-stages.svg";
import demoClipSubtitles from "@/assets/demo/input-processing-output.en.vtt";
import demoClip from "@/assets/demo/input-processing-output.mp4";

import { InputProcessOutputDiagram } from "./demo-figures";

// A deliberately undecodable address: shows the fallbacks without a network
// request.
const BROKEN_IMAGE = "data:image/png;base64,AAAA";
const BROKEN_VIDEO = "data:video/mp4;base64,AAAA";

/** Showcase: figure, steps, formula, tabs, example, term and video. */
export function VisualsDemo() {
  return (
    <>
      {/* ----- StudyFigure ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Figures</StudyHeading>

        <StudyFigure
          number={1}
          caption="Every program follows the input, processing, output cycle."
          ariaLabel="Block diagram: Input leads to Processing, which leads to Output."
          description="Input comes from the keyboard or a file. Processing is carried out by the program's instructions. Output goes to the screen or a file."
          zoomable
        >
          <InputProcessOutputDiagram />
        </StudyFigure>

        <StudyFigure
          src={compilationStages}
          alt="Flow from the source file main.c through the preprocessor, compiler and linker to an executable that is ready to run."
          width={760}
          height={170}
          number={2}
          caption="Stages that turn a C source file into an executable (local image file)."
          zoomable
        />

        <StudyFigure
          src={BROKEN_IMAGE}
          alt="Memory layout of an integer variable."
          number={3}
          caption="When an image cannot be loaded, its text alternative is shown instead."
        />
      </section>

      {/* ----- StudySteps ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Steps</StudyHeading>

        <StudySteps
          title="Add two integers"
          steps={[
            {
              id: "read",
              title: "Read two integers",
              content: (
                <>
                  <p>
                    Declare two variables and read a value into each with{" "}
                    <code>scanf()</code>.
                  </p>

                  <CodeBlock
                    language="c"
                    code={`int a, b;\nscanf("%d %d", &a, &b);`}
                    showLineNumbers={false}
                  />
                </>
              ),
            },
            {
              id: "add",
              title: "Add them",
              content: (
                <>
                  <p>Store the result in a third variable.</p>

                  <StudyTable
                    headers={["Variable", "Value"]}
                    rows={[
                      [<code>a</code>, 10],
                      [<code>b</code>, 20],
                      [<code>sum</code>, 30],
                    ]}
                    ariaLabel="Values after adding"
                  />
                </>
              ),
            },
            {
              id: "print",
              title: "Print the sum",
              content: (
                <CodeBlock
                  language="c"
                  code={'printf("Sum = %d\\n", sum);'}
                  output="Sum = 30"
                  showLineNumbers={false}
                />
              ),
            },
          ]}
        />

        <StudySteps
          start={4}
          steps={[
            {
              id: "check",
              content:
                "A single step is valid, and numbering can continue from an earlier list.",
            },
          ]}
        />
      </section>

      {/* ----- StudyFormula ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Formulas</StudyHeading>

        <StudyParagraph>
          Inline math stays inside the sentence: the area of a circle is{" "}
          <StudyFormula latex="A = \pi r^2" display={false} />, where{" "}
          <StudyFormula latex="r" display={false} /> is the radius.
        </StudyParagraph>

        <StudyFormula
          latex="\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i"
          number={1}
          description="The mean is the sum of all values divided by how many values there are."
        />

        <StudyFormula latex="\frac{3}{4} + \frac{1}{8} = \frac{7}{8}" number={2} />

        <StudyFormula latex="c = \sqrt{a^2 + b^2}" number={3} />

        <StudyFormula
          latex="A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}"
          number={4}
        />

        <StudyFormula
          latex="(a+b)^8 = a^8 + 8a^7b + 28a^6b^2 + 56a^5b^3 + 70a^4b^4 + 56a^3b^5 + 28a^2b^6 + 8ab^7 + b^8"
          description="A long equation scrolls inside its own area on narrow screens."
        />

        <StudyParagraph>
          Invalid LaTeX never breaks the lesson. Display mode shows the source
          and the reason:
        </StudyParagraph>

        <StudyFormula latex="\frac{1}{2" />

        <StudyParagraph>
          Inline mode marks the source in place:{" "}
          <StudyFormula latex="\sqrt{x" display={false} />.
        </StudyParagraph>
      </section>

      {/* ----- StudyTabs ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Tabs</StudyHeading>

        <StudyParagraph>
          Answer the question in the Example tab, switch tabs, and come back:
          your answer is still there.
        </StudyParagraph>

        <StudyTabs
          ariaLabel="printf at a glance"
          tabs={[
            {
              id: "syntax",
              label: "Syntax",
              content: (
                <CodeBlock
                  language="c"
                  code={'printf("format string", arguments);'}
                  showLineNumbers={false}
                />
              ),
            },
            {
              id: "example",
              label: "Example",
              content: (
                <>
                  <CodeBlock
                    language="c"
                    code={'int marks = 85;\nprintf("Marks: %d\\n", marks);'}
                    output="Marks: 85"
                  />

                  <StudyFillBlank
                    question="Which format specifier prints an int in decimal?"
                    acceptedAnswers={["%d", "%i"]}
                    caseSensitive
                    explanation="Both %d and %i print a signed decimal integer with printf()."
                  />
                </>
              ),
            },
            {
              id: "explanation",
              label: "Explanation",
              content: (
                <p>
                  The format string is printed as written, except that each
                  conversion specifier is replaced by the next argument.
                </p>
              ),
            },
            {
              id: "advanced",
              label: "Advanced (coming later)",
              content: <p>Not available yet.</p>,
              disabled: true,
            },
          ]}
        />
      </section>

      {/* ----- StudyExample ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Worked examples</StudyHeading>

        <StudyExample
          number={1}
          title="Area of a rectangle"
          problem="Find the area of a rectangle that is 12 cm long and 5 cm wide."
          given={
            <StudyFormula
              latex="l = 12\ \text{cm}, \quad w = 5\ \text{cm}"
              display={false}
            />
          }
          solution={
            <>
              <p>Use the area formula and substitute the given values.</p>

              <StudyFormula latex="A = l \times w" />

              <StudyFormula latex="A = 12 \times 5 = 60" />
            </>
          }
          answer={
            <>
              The area is{" "}
              <StudyFormula latex="60\ \text{cm}^2" display={false} />.
            </>
          }
        />

        {/* Composite: StudyExample → StudySteps → CodeBlock → StudyCallout */}

        <StudyExample
          number={2}
          title="Write a program for the area"
          problem="Write a C program that reads the length and width of a rectangle and prints its area."
          revealSolution
          solution={
            <>
              <StudySteps
                steps={[
                  {
                    id: "input",
                    title: "Read the two values",
                    content: (
                      <p>
                        Use one <code>scanf()</code> call with two{" "}
                        <code>%d</code> specifiers.
                      </p>
                    ),
                  },
                  {
                    id: "compute",
                    title: "Multiply and print",
                    content: (
                      <CodeBlock
                        language="c"
                        filename="area.c"
                        code={`#include <stdio.h>

int main(void) {
    int length, width;

    scanf("%d %d", &length, &width);
    printf("Area = %d\\n", length * width);

    return 0;
}`}
                        output="Area = 60"
                      />
                    ),
                  },
                ]}
              />

              <StudyCallout variant="note">
                The output shown is for the input <code>12 5</code>.
              </StudyCallout>
            </>
          }
          answer="For the input 12 5 the program prints Area = 60."
        />
      </section>

      {/* ----- StudyTerm ----- */}

      <section className="min-w-0 space-y-3">
        <StudyHeading>Terms</StudyHeading>

        <StudyParagraph>
          A{" "}
          <StudyTerm
            term="compiler"
            definition="A program that translates source code written in a high-level language into machine code that a computer can run."
          />{" "}
          translates source code. The result is combined with library code by
          the{" "}
          <StudyTerm
            term="linker"
            definition={
              <>
                A program that joins object files and libraries into one
                executable. In C, it resolves names such as{" "}
                <StudyInlineCode>printf</StudyInlineCode>.
              </>
            }
          />
          .
        </StudyParagraph>
      </section>

      {/* ----- StudyVideo ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Video</StudyHeading>

        <StudyVideo
          src={demoClip}
          title="Input, processing and output"
          caption="A silent nine-second clip made for this demo. It starts only when you press play; the subtitle track repeats the on-screen text."
          tracks={[
            {
              src: demoClipSubtitles,
              srcLang: "en",
              label: "English",
              kind: "subtitles",
            },
          ]}
          transcript={
            <>
              <p>The clip has no sound. It shows three boxes in a row.</p>
              <p>Input: the numbers 10 and 20 are typed.</p>
              <p>Processing: the program adds them.</p>
              <p>Output: the result, 30, is displayed.</p>
            </>
          }
        />

        <StudyVideo
          src={BROKEN_VIDEO}
          title="Missing video file"
          caption="When a video file cannot be loaded, a clear message replaces the player."
        />

        <StudyVideo
          provider="youtube"
          videoId="fNk_zzaMoSs"
          title="Vectors: Chapter 1, Essence of linear algebra"
          caption="External example by 3Blue1Brown, hosted on YouTube. Nothing is requested from YouTube until you press the button."
        />
      </section>
    </>
  );
}
