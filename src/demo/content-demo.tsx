import {
  AuthoringError,
  StudyInlineCode,
  StudyLink,
  StudyParagraph,
} from "@/components/learning";
import { ContentRenderer, parseDocument } from "@/content";

import sample from "./content-sample.json";

// The file is bundled, so it is validated once rather than on every render.
// The inferred JSON type is deliberately not trusted: it is checked as unknown.
const result = parseDocument(sample);

/** Showcase: study cards rendered from a JSON file by the content engine. */
export function ContentDemo() {
  return (
    <>
      <StudyParagraph>
        The cards and accordions below are not written in JSX. They come from{" "}
        <StudyInlineCode>src/demo/content-sample.json</StudyInlineCode>, which
        the content engine validates and renders with{" "}
        <StudyInlineCode>StudyCard</StudyInlineCode> and{" "}
        <StudyInlineCode>StudyAccordion</StudyInlineCode>. The accordion
        contains cards and another accordion. The{" "}
        <StudyLink href="/studio/">content studio</StudyLink> uses the same
        renderer for its preview and exports files in this format.
      </StudyParagraph>

      {result.ok ? (
        <ContentRenderer document={result.document} />
      ) : (
        <AuthoringError component="content document" message={result.message} />
      )}
    </>
  );
}
