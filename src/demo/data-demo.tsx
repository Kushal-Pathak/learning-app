import {
  StudyAnimation,
  StudyChart,
  StudyHeading,
  StudyParagraph,
  StudyTimeline,
} from "@/components/learning";

import { DataFlowDiagram, VariableStateDiagram } from "./demo-figures";

/** Showcase: charts, timelines and step-through animations. */
export function DataDemo() {
  return (
    <>
      {/* ----- StudyChart ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Charts</StudyHeading>

        <StudyParagraph>
          All figures on this page are sample data for demonstration. Every
          chart offers its values as a table, so nothing depends on colour or
          on hovering.
        </StudyParagraph>

        <StudyChart
          type="bar"
          ariaLabel="Marks by subject"
          labels={["Maths", "Physics", "Chemistry", "English", "Computer"]}
          series={[{ values: [78, 64, 71, 85, 92] }]}
          xLabel="Subject"
          yLabel="Marks"
          caption="Bar chart: one student's marks out of 100 in five subjects (sample data)."
        />

        <StudyChart
          type="line"
          ariaLabel="Daily study minutes over two weeks"
          labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
          series={[
            { name: "Week 1", values: [45, 60, 30, 75, 90, 120, 50] },
            { name: "Week 2", values: [50, 55, null, 80, 85, 100, 65] },
          ]}
          xLabel="Day"
          yLabel="Study time"
          unit="min"
          caption="Line chart with two series. Wednesday of week 2 has no value, so the line has a gap (sample data)."
        />

        <StudyChart
          type="scatter"
          ariaLabel="Hours studied and test score"
          series={[
            {
              points: [
                { x: 1, y: 42 },
                { x: 2, y: 50 },
                { x: 2.5, y: 48 },
                { x: 3, y: 61 },
                { x: 4, y: 65 },
                { x: 4.5, y: 72 },
                { x: 5, y: 70 },
                { x: 6, y: 84 },
                { x: 7, y: 88 },
              ],
            },
          ]}
          xLabel="Hours studied"
          yLabel="Test score"
          caption="Scatter plot: each point is one student (sample data)."
        />

        <StudyHeading level={3}>Edge cases</StudyHeading>

        <StudyChart
          type="bar"
          ariaLabel="Change in score from the previous test"
          labels={["Test 2", "Test 3", "Test 4", "Test 5", "Test 6"]}
          series={[{ values: [5, -3, 0, 8, -6] }]}
          yLabel="Change"
          unit="marks"
          dataTable="expanded"
          caption="Negative and zero values are drawn from the zero baseline. The data table is shown expanded here."
        />

        <StudyChart
          type="line"
          ariaLabel="Attendance"
          labels={[]}
          series={[]}
          caption="An empty dataset shows a plain message instead of a broken plot."
        />
      </section>

      {/* ----- StudyTimeline ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Timeline</StudyHeading>

        <StudyTimeline
          title="Milestones in the C language"
          events={[
            {
              id: "origin",
              date: "1972",
              dateTime: "1972",
              title: "C is created",
              content:
                "Dennis Ritchie develops C at Bell Labs, alongside the Unix operating system.",
            },
            {
              id: "knr",
              date: "1978",
              dateTime: "1978",
              title: "The C Programming Language is published",
              content:
                "The book by Brian Kernighan and Dennis Ritchie becomes the informal reference for the language.",
            },
            {
              id: "c89",
              date: "1989",
              dateTime: "1989",
              title: "ANSI standard (C89)",
              content: "The first official standard for C is approved.",
            },
            {
              id: "c99",
              date: "1999",
              dateTime: "1999",
              title: "C99",
            },
            {
              id: "c11",
              date: "2011",
              dateTime: "2011",
              title: "C11",
            },
          ]}
        />

        <StudyTimeline
          title="A study plan with generic periods"
          headingLevel={4}
          events={[
            { id: "w1", date: "Week 1", title: "Data types and operators" },
            { id: "w2", date: "Week 2", title: "Input and output" },
            { id: "w3", date: "Week 3", title: "Decision making" },
          ]}
        />
      </section>

      {/* ----- StudyAnimation ----- */}

      <section className="min-w-0 space-y-4">
        <StudyHeading>Step-through animations</StudyHeading>

        <StudyAnimation
          title="How the value of x changes"
          allowPlay
          aspectRatio="16/5"
          frames={[
            {
              id: "declare",
              content: <VariableStateDiagram statement="int x = 2;" value={2} />,
              explanation: (
                <p>
                  The variable <code>x</code> is created and holds the value 2.
                </p>
              ),
            },
            {
              id: "add",
              content: (
                <VariableStateDiagram
                  statement="x = x + 3;"
                  value={5}
                  previous={2}
                />
              ),
              explanation: (
                <p>
                  The right-hand side is evaluated first: 2 + 3 is 5. Then 5 is
                  stored in <code>x</code>.
                </p>
              ),
            },
            {
              id: "double",
              content: (
                <VariableStateDiagram
                  statement="x = x * 2;"
                  value={10}
                  previous={5}
                />
              ),
              explanation: (
                <p>
                  5 × 2 is 10, so <code>x</code> now holds 10. The earlier
                  values are gone.
                </p>
              ),
            },
          ]}
        />

        <StudyAnimation
          title="Where typed input goes (manual stepping only)"
          frames={[
            {
              id: "type",
              content: <DataFlowDiagram active={0} />,
              explanation: "You type 25 and press Enter on the keyboard.",
            },
            {
              id: "buffer",
              content: <DataFlowDiagram active={1} />,
              explanation:
                "The characters wait in the standard input buffer until the program reads them.",
            },
            {
              id: "scan",
              content: <DataFlowDiagram active={2} />,
              explanation:
                "scanf() reads the characters, converts them to the integer 25 and stores it in the variable.",
            },
          ]}
        />
      </section>
    </>
  );
}
