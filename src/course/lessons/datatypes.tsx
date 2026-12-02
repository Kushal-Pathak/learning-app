import {
  CodeBlock,
  StudyAccordion,
  StudyCallout,
  StudyList,
  StudyQuiz,
} from "@/components/learning";

import { headingClass } from "./typography";
import { DataTypesTable } from "./sample-tables";

/** Body of the "datatypes" lesson, shown below its introduction and example. */
export function DataTypesLesson() {
  return (
    <>
      <section className="min-w-0 space-y-3">
        <h2 className={headingClass}>Basic data types</h2>

        <DataTypesTable />
      </section>

      <StudyCallout variant="note">
        The size of a data type can depend on the compiler and system
        architecture.
      </StudyCallout>

      <StudyList
        title="Types of data"
        items={[
          <>
            <strong>Integer:</strong> Stores whole numbers.
          </>,
          <>
            <strong>Floating-point:</strong> Represents real numbers
            with limited precision.
          </>,
          <>
            <strong>Character:</strong> Represents character values.
          </>,
        ]}
      />

      <StudyAccordion question="What is the difference between int and float?">
        <p>
          int represents whole numbers, whereas float represents
          floating-point numbers.
        </p>

        <CodeBlock
          language="c"
          code={`int age = 25;
float price = 25.5f;`}
        />
      </StudyAccordion>

      <StudyQuiz
        question="Which type is suitable for storing 25.5?"
        options={[
          { id: "a", label: "int" },
          { id: "b", label: "char" },
          { id: "c", label: "float" },
          { id: "d", label: "void" },
        ]}
        correctOptionId="c"
        explanation="float can represent numbers with fractional parts."
      />
    </>
  );
}
