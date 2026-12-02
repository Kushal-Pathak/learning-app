import {
  CodeBlock,
  StudyAccordion,
  StudyCallout,
  StudyList,
  StudyQuiz,
  StudyTable,
} from "@/components/learning";

/** Body of the "unformatted" lesson, shown below its introduction and example. */
export function UnformattedLesson() {
  return (
    <>
      <StudyList
        title="Characteristics"
        items={[
          "Does not require format specifiers.",
          "Supports character and string operations.",
          "Provides simple I/O functions.",
        ]}
      />

      <StudyTable
        headers={["Function", "Purpose", "Syntax"]}
        rows={[
          [
            <code>getchar()</code>,
            "Reads a character",
            <code>getchar();</code>,
          ],
          [
            <code>putchar()</code>,
            "Writes a character",
            <code>putchar(ch);</code>,
          ],
          [
            <code>puts()</code>,
            "Writes a string with a newline",
            <code>{'puts("Hello");'}</code>,
          ],
          [
            <code>fgets()</code>,
            "Reads a string with a size limit",
            <code>fgets(str, size, stdin);</code>,
          ],
        ]}
      />

      <StudyCallout variant="warning" title="Handling end-of-file">
        Store the return value of <code>getchar()</code> in an{" "}
        <code>int</code> variable so that EOF can be distinguished
        from valid character values.
      </StudyCallout>

      <StudyAccordion question="Differentiate between getchar() and putchar().">
        <StudyList
          items={[
            "getchar() reads a character.",
            "putchar() writes a character.",
          ]}
        />

        <CodeBlock
          language="c"
          code={`int ch = getchar();

if (ch != EOF) {
    putchar(ch);
}`}
          output="A"
        />
      </StudyAccordion>

      <StudyQuiz
        question="Which function reads a character from standard input?"
        options={[
          { id: "a", label: "putchar()" },
          { id: "b", label: "printf()" },
          { id: "c", label: "getchar()" },
          { id: "d", label: "puts()" },
        ]}
        correctOptionId="c"
        explanation="getchar() reads the next character from stdin."
      />
    </>
  );
}
