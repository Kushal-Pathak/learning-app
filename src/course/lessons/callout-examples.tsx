import {
  CodeBlock,
  StudyCallout,
  StudyList,
  StudyTable,
} from "@/components/learning";

/** One StudyCallout of each variant. */
export function CalloutExamples() {
  return (
    <div className="min-w-0 space-y-3">
      {/* Note */}

      <StudyCallout variant="note">
        C is a <strong>case-sensitive</strong> programming language. The
        identifiers <code>age</code> and <code>Age</code> are treated as
        different identifiers.
      </StudyCallout>

      {/* Tip */}

      <StudyCallout variant="tip">
        Use meaningful variable names such as <code>totalMarks</code> instead of{" "}
        <code>x</code> to make programs easier to understand.
      </StudyCallout>

      {/* Important */}

      <StudyCallout variant="important">
        Always ensure that the format specifier matches the expected argument
        type when using <code>printf()</code> and <code>scanf()</code>.
      </StudyCallout>

      {/* Warning */}

      <StudyCallout variant="warning">
        Reading an uninitialized automatic integer variable can result in
        undefined behavior. Assign a value before using it.
      </StudyCallout>

      {/* Common mistake with list */}

      <StudyCallout variant="mistake">
        <p>
          Do not confuse the assignment operator with the equality operator.
        </p>

        <StudyList
          items={[
            <>
              <code>x = 5</code> assigns the value 5 to x.
            </>,
            <>
              <code>x == 5</code> compares x with 5.
            </>,
          ]}
        />
      </StudyCallout>

      {/* Exam focus with list */}

      <StudyCallout variant="exam">
        <p>Prepare the following topics for revision:</p>

        <StudyList
          items={[
            "Standard input and output streams.",
            "Formatted and unformatted I/O.",
            "Common format specifiers.",
            "Programs using printf() and scanf().",
          ]}
        />
      </StudyCallout>
    </div>
  );
}

/** Callouts that contain other components, or omit their title or icon. */
export function AdvancedCalloutExamples() {
  return (
    <div className="min-w-0 space-y-4">
      {/* Custom title with CodeBlock */}

      <StudyCallout variant="mistake" title="Assignment vs. comparison">
        <p>
          Using the assignment operator instead of the equality operator can
          produce unexpected results.
        </p>

        <CodeBlock
          language="c"
          code={`// Incorrect for comparison
if (x = 5) {
    printf("Equal");
}

// Correct
if (x == 5) {
    printf("Equal");
}`}
        />

        <p>
          The equality operator compares two values without assigning a new
          value.
        </p>
      </StudyCallout>

      {/* StudyTable inside callout */}

      <StudyCallout
        variant="important"
        title="Remember these format specifiers"
      >
        <StudyTable
          headers={["Specifier", "Purpose"]}
          rows={[
            [<code>%d</code>, "Decimal integer"],
            [<code>%f</code>, "Floating-point"],
            [<code>%c</code>, "Character"],
            [<code>%s</code>, "String"],
          ]}
        />
      </StudyCallout>

      {/* Without title */}

      <StudyCallout variant="tip" showTitle={false}>
        Practice writing programs independently before looking at their
        solutions.
      </StudyCallout>

      {/* Without icon */}

      <StudyCallout
        variant="note"
        title="Platform-independent concepts"
        showIcon={false}
      >
        The core concepts of input and output apply across many programming
        languages.
      </StudyCallout>

      {/* Without icon and title */}

      <StudyCallout variant="exam" showIcon={false} showTitle={false}>
        Revise the differences between input functions before attempting the
        exercises.
      </StudyCallout>
    </div>
  );
}
