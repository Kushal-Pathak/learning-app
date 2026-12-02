import {
  CodeBlock,
  StudyCallout,
  StudyCodeRunner,
  StudyHeading,
  StudyList,
  StudyParagraph,
} from "@/components/learning";

const sumProgram = `#include <stdio.h>

int main(void) {
    int a, b;

    scanf("%d %d", &a, &b);
    printf("Sum = %d\\n", a + b);

    return 0;
}`;

/** Showcase: read-only code blocks and the editable code runner. */
export function CodeDemo() {
  return (
    <>
      {/* ----- CodeBlock ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Read-only code</StudyHeading>

        <StudyParagraph>
          <code>CodeBlock</code> presents code that learners read. Its output
          is written by the lesson author, not produced by running the code.
        </StudyParagraph>

        <CodeBlock
          language="c"
          code={'printf("Hello, world!\\n");'}
          showLineNumbers={false}
        />

        <CodeBlock
          language="c"
          filename="sum.c"
          code={sumProgram}
          output="Sum = 30"
        />
      </section>

      {/* ----- StudyCodeRunner ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Editable code</StudyHeading>

        <StudyParagraph>
          <code>StudyCodeRunner</code> lets learners edit a program and its
          input. It runs code only through an execution service supplied by
          the host application.
        </StudyParagraph>

        <StudyCallout variant="important" title="Run is unavailable in this demo">
          <p>
            This project has no code execution service, so the Run button is
            disabled and no output is invented. Editing, the input field and
            Reset all work.
          </p>

          <StudyList
            items={[
              "The host passes a runCode adapter that sends the code to an isolated runner.",
              "The runner, not the browser, must enforce time, memory and output limits.",
              "Setup details are in docs/study-components.md.",
            ]}
          />
        </StudyCallout>

        <StudyCodeRunner
          language="c"
          filename="sum.c"
          initialCode={sumProgram}
          stdin="10 20"
        />
      </section>
    </>
  );
}
