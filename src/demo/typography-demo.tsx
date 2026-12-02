import {
  StudyCallout,
  StudyCard,
  StudyDivider,
  StudyHeading,
  StudyInlineCode,
  StudyLink,
  StudyList,
  StudyParagraph,
  StudyQuote,
} from "@/components/learning";

/** Showcase: typography primitives with StudyCard, StudyList and StudyCallout. */
export function TypographyDemo() {
  return (
    <>
      {/* Headings, paragraphs and inline code */}

      <section className="min-w-0 space-y-3">
        <StudyHeading id="formatted-io">Formatted input and output</StudyHeading>

        <StudyParagraph>
          The function <StudyInlineCode>scanf()</StudyInlineCode> reads values
          according to a format string. The specifier{" "}
          <StudyInlineCode>%d</StudyInlineCode> reads a decimal integer, and{" "}
          <StudyInlineCode>&amp;age</StudyInlineCode> passes the address where
          the value is stored.
        </StudyParagraph>

        <StudyHeading level={3}>General syntax</StudyHeading>

        <StudyParagraph>
          A call names the function, then lists a <strong>format string</strong>{" "}
          followed by one argument for each conversion specifier.
        </StudyParagraph>

        <StudyHeading level={4}>Level 4: a sub-topic</StudyHeading>

        <StudyHeading level={5}>Level 5: a minor heading</StudyHeading>

        <StudyHeading level={6}>Level 6: a label-style heading</StudyHeading>

        <StudyParagraph>
          Long tokens wrap instead of widening the page:{" "}
          <StudyInlineCode>
            calculate_average_marks_for_all_registered_students_in_semester_one()
          </StudyInlineCode>
          .
        </StudyParagraph>
      </section>

      <StudyDivider />

      {/* Links */}

      <section className="min-w-0 space-y-3">
        <StudyHeading>Links</StudyHeading>

        <StudyParagraph>
          Internal links stay in the same tab, for example the lesson on{" "}
          <StudyLink href="#formatted">formatted input and output</StudyLink>.
          External links open a new tab only when asked to:{" "}
          <StudyLink
            href="https://en.cppreference.com/w/c/io/fprintf"
            target="_blank"
            showExternalIcon
          >
            printf reference on cppreference.com
          </StudyLink>
          .
        </StudyParagraph>
      </section>

      <StudyDivider spacing="sm" />

      {/* Quotes */}

      <section className="min-w-0 space-y-3">
        <StudyHeading>Quotations</StudyHeading>

        <StudyQuote source="Sample course notes" cite="Unit 3: Input and output">
          Read a format string from left to right. Each conversion specifier
          uses the next argument in the list.
        </StudyQuote>

        <StudyQuote>
          <p>A quotation can also stand alone, without an attribution.</p>
          <p>Several paragraphs keep their spacing.</p>
        </StudyQuote>
      </section>

      <StudyDivider />

      {/* Existing content components next to the primitives */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Cards, lists and callouts</StudyHeading>

        <StudyCard
          title="Definition: format specifier"
          description={
            <>
              A format specifier is a placeholder beginning with{" "}
              <StudyInlineCode>%</StudyInlineCode> that tells an input or
              output function how to convert a value.
            </>
          }
        />

        <StudyList
          title="When to use each component"
          headingLevel={3}
          items={[
            <>
              <strong>StudyCard:</strong> a definition, concept or summary.
            </>,
            <>
              <strong>StudyCallout:</strong> a note, tip or warning that must
              stand out from the main text.
            </>,
            <>
              <strong>StudyList:</strong> short related points; use StudySteps
              when each step needs its own explanation.
            </>,
          ]}
        />

        <StudyCallout variant="tip">
          Use <StudyInlineCode>StudyParagraph</StudyInlineCode> for running
          text and keep tables, lists and code blocks beside it, not inside
          it.
        </StudyCallout>
      </section>
    </>
  );
}
