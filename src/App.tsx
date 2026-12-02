import { useEffect, useState, type ComponentType } from "react";

import {
  AppShell,
  PageHeader,
  LessonNavigation,
  type Course,
  type Theme,
} from "@/components/layout";

import {
  StudyCard,
  CodeBlock,
  StudyTable,
  StudyList,
  StudyAccordion,
  StudyQuiz,
  StudyCallout,
  StudyHeading,
  StudyLink,
  StudyParagraph,
} from "@/components/learning";

import { Button } from "@/components/ui/button";

import { CodeDemo } from "@/demo/code-demo";
import { DataDemo } from "@/demo/data-demo";
import { PracticeDemo } from "@/demo/practice-demo";
import { TypographyDemo } from "@/demo/typography-demo";
import { VisualsDemo } from "@/demo/visuals-demo";

// ========================================
// Sample lessons
// ========================================

const lessons = [
  {
    id: "datatypes",
    title: "Data types in C",
    href: "#datatypes",
    unit: "02",
    topic: "2.1",
    description:
      "Understand the different types of data used in C programming.",
    heading: "What is a data type?",
    body: "A data type specifies the kind of value a variable can store, its representation and the operations that can be performed on it.",
    code: `int age = 25;
float marks = 85.5f;
char grade = 'A';
double pi = 3.14159265;`,
    output: undefined,
  },
  {
    id: "streams",
    title: "Introduction to streams",
    href: "#streams",
    unit: "03",
    topic: "3.1",
    description:
      "Understand how data flows between a program and input or output devices.",
    heading: "What is a stream?",
    body: "A stream is a logical sequence of data flowing between a program and a source or destination.",
    code: `#include <stdio.h>

int main(void) {
    int age;

    printf("Enter your age: ");
    scanf("%d", &age);

    printf("Your age is %d\\n", age);

    return 0;
}`,
    output: `Enter your age: 25
Your age is 25`,
  },
  {
    id: "formatted",
    title: "Formatted input and output",
    href: "#formatted",
    unit: "03",
    topic: "3.2",
    description:
      "Learn how to read and display data using format specifiers in C.",
    heading: "What is formatted I/O?",
    body: "Formatted input and output allow a program to read and display data in a specified format using functions such as scanf() and printf().",
    code: `#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;
    int sum = a + b;

    printf("Sum = %d\\n", sum);

    return 0;
}`,
    output: "Sum = 30",
  },
  {
    id: "unformatted",
    title: "Unformatted input and output",
    href: "#unformatted",
    unit: "03",
    topic: "3.3",
    description:
      "Learn how to read and write characters without format specifiers.",
    heading: "What is unformatted I/O?",
    body: "Unformatted input and output functions read or write data without requiring format specifiers.",
    code: `#include <stdio.h>

int main(void) {
    int ch = getchar();

    if (ch != EOF) {
        putchar(ch);
    }

    return 0;
}`,
    output: "A",
  },
  {
    id: "revision",
    title: "Revision questions",
    href: "#revision",
    unit: "03",
    topic: "3.4",
    description: "Test your understanding before revealing the answers.",
    heading: "Practice and revise",
    body: "Try answering each question independently before revealing its solution.",
    code: "",
    output: undefined,
  },
  {
    id: "quiz",
    title: "MCQ practice",
    href: "#quiz",
    unit: "03",
    topic: "3.5",
    description:
      "Practice multiple-choice questions with detailed explanations.",
    heading: "Check your knowledge",
    body: "Select the best answer and review the explanation after submitting your response.",
    code: "",
    output: undefined,
  },
  {
    id: "callouts",
    title: "Important notes",
    href: "#callouts",
    unit: "03",
    topic: "3.6",
    description:
      "Review important concepts, warnings, tips and common mistakes.",
    heading: "Things to remember",
    body: "The following notes highlight essential concepts and useful programming practices.",
    code: "",
    output: undefined,
  },
];

// ========================================
// Component showcase pages
// These are demo pages for the component library, not part of the syllabus.
// ========================================

type ShowcasePage = {
  id: string;
  title: string;
  href: string;
  description: string;
  components: readonly string[];
  Demo: ComponentType;
};

const showcasePages: readonly ShowcasePage[] = [
  {
    id: "showcase-typography",
    title: "Typography and content",
    href: "#showcase-typography",
    description:
      "Headings, paragraphs, inline code, links, dividers and quotations, with cards, lists and callouts.",
    components: [
      "StudyHeading",
      "StudyParagraph",
      "StudyInlineCode",
      "StudyLink",
      "StudyDivider",
      "StudyQuote",
      "StudyCard",
      "StudyList",
      "StudyCallout",
    ],
    Demo: TypographyDemo,
  },
  {
    id: "showcase-visuals",
    title: "Visual explanations",
    href: "#showcase-visuals",
    description:
      "Figures, step-by-step procedures, formulas, tabs, worked examples, glossary terms and video.",
    components: [
      "StudyFigure",
      "StudySteps",
      "StudyFormula",
      "StudyTabs",
      "StudyExample",
      "StudyTerm",
      "StudyVideo",
    ],
    Demo: VisualsDemo,
  },
  {
    id: "showcase-data",
    title: "Charts, timelines and animation",
    href: "#showcase-data",
    description:
      "Bar, line and scatter charts, a dated timeline and step-through animations.",
    components: ["StudyChart", "StudyTimeline", "StudyAnimation"],
    Demo: DataDemo,
  },
  {
    id: "showcase-practice",
    title: "Practice activities",
    href: "#showcase-practice",
    description:
      "Reveal questions, multiple choice, fill in the blank, flashcards, matching, ordering and checklists.",
    components: [
      "StudyAccordion",
      "StudyQuiz",
      "StudyFillBlank",
      "StudyFlashcard",
      "StudyMatching",
      "StudyReorder",
      "StudyChecklist",
    ],
    Demo: PracticeDemo,
  },
  {
    id: "showcase-code",
    title: "Code practice",
    href: "#showcase-code",
    description:
      "Read-only code blocks with and without output, and the editable code runner.",
    components: ["CodeBlock", "StudyCodeRunner"],
    Demo: CodeDemo,
  },
];

// Previous / next navigation runs through the lessons, then the showcase.
const allPages = [...lessons, ...showcasePages];

// ========================================
// Course structure
// ========================================

const course: Course = {
  title: "C Programming",
  subtitle: "BCA · Semester I",
  overviewHref: "#overview",
  units: [
    {
      id: "fundamentals",
      number: "02",
      title: "Fundamentals of C",
      topics: lessons.filter((lesson) => lesson.unit === "02"),
    },
    {
      id: "io",
      number: "03",
      title: "Input and output",
      topics: lessons.filter((lesson) => lesson.unit === "03"),
    },
    {
      id: "showcase",
      number: "UI",
      title: "Component showcase (demo)",
      topics: showcasePages,
    },
  ],
};

// Units that belong to the sample syllabus (everything except the showcase).
const syllabusUnits = course.units.filter((unit) => unit.id !== "showcase");

// ========================================
// Theme and navigation helpers
// ========================================

function getTheme(): Theme {
  try {
    const saved = localStorage.getItem("study-theme");

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Storage is optional.
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getPage() {
  const id = window.location.hash.slice(1);

  return id === "overview" || allPages.some((entry) => entry.id === id)
    ? id
    : "formatted";
}

// ========================================
// Shared typography
// ========================================

const headingClass = "text-lg font-bold text-[color:var(--study-heading)]";

const paragraphClass =
  "text-[15px] leading-[1.75] text-[color:var(--study-description)]";

// ========================================
// Reusable sample tables
// ========================================

function DataTypesTable() {
  return (
    <StudyTable
      headers={["Data type", "Size", "Description", "Example"]}
      rows={[
        [<code>char</code>, "1 byte", "Character", <code>'A'</code>],
        [<code>int</code>, "4 bytes", "Integer", 25],
        [
          <code>float</code>,
          "4 bytes",
          "Single-precision floating-point",
          <code>3.14f</code>,
        ],
        [
          <code>double</code>,
          "8 bytes",
          "Double-precision floating-point",
          3.14159,
        ],
        [<code>void</code>, "—", "No value", "—"],
      ]}
      caption="The sizes shown are typical and may vary by system."
    />
  );
}

function FormatSpecifierTable() {
  return (
    <StudyTable
      headers={["Specifier", "Data type", "Purpose", "Example", "Output"]}
      rows={[
        [<code>%d</code>, <code>int</code>, "Decimal integer", 25, 25],
        [
          <code>%f</code>,
          <code>double</code>,
          "Floating-point",
          3.5,
          "3.500000",
        ],
        [
          <code>%.2f</code>,
          <code>double</code>,
          "Two decimal places",
          3.14159,
          "3.14",
        ],
        [<code>%c</code>, <code>int</code>, "Character", "'A'", "A"],
        [<code>%s</code>, <code>char *</code>, "String", '"Hello"', "Hello"],
        [
          <code>%x</code>,
          <code>unsigned int</code>,
          "Hexadecimal",
          "255u",
          "ff",
        ],
      ]}
      caption="These examples demonstrate printf() format specifiers."
    />
  );
}

function StandardStreamsTable() {
  return (
    <StudyTable
      headers={["Stream", "Full name", "Purpose"]}
      rows={[
        [<code>stdin</code>, "Standard input", "Receives input data."],
        [
          <code>stdout</code>,
          "Standard output",
          "Displays normal program output.",
        ],
        [
          <code>stderr</code>,
          "Standard error",
          "Displays diagnostic messages.",
        ],
      ]}
    />
  );
}

function ComparisonTable() {
  return (
    <StudyTable
      headers={["Basis", "Formatted I/O", "Unformatted I/O"]}
      rows={[
        [
          <strong>Format specifiers</strong>,
          "Used for value conversions",
          "Not required",
        ],
        [
          <strong>Functions</strong>,
          <code>printf(), scanf()</code>,
          <code>getchar(), putchar()</code>,
        ],
        [
          <strong>Control</strong>,
          "Greater formatting control",
          "Direct character or string operations",
        ],
        [
          <strong>Example</strong>,
          <code>{'printf("%d", 25);'}</code>,
          <code>{"putchar('A');"}</code>,
        ],
      ]}
    />
  );
}

// ========================================
// StudyCallout showcase
// ========================================

function CalloutExamples() {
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

// ========================================
// Composable callouts
// ========================================

function AdvancedCalloutExamples() {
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

// ========================================
// StudyAccordion showcase
// ========================================

function RevisionQuestions() {
  return (
    <div className="min-w-0 space-y-2.5">
      <StudyAccordion number={1} question="What is a stream in C?">
        A stream is a logical sequence of data flowing between a program and a
        source or destination.
      </StudyAccordion>

      <StudyAccordion number={2} question="Explain the three standard streams.">
        <StandardStreamsTable />

        <StudyCallout variant="note">
          Standard streams are not limited to keyboards and screens. They can
          also be redirected.
        </StudyCallout>
      </StudyAccordion>

      <StudyAccordion
        number={3}
        question="Write a program to add two integers."
      >
        <CodeBlock
          language="c"
          filename="main.c"
          code={`#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;

    printf("Sum = %d", a + b);

    return 0;
}`}
          output="Sum = 30"
        />

        <StudyList
          type="ordered"
          items={[
            "Declare two integer variables.",
            "Add the values.",
            "Display the result.",
          ]}
        />
      </StudyAccordion>

      <StudyAccordion
        number={4}
        question="Differentiate between formatted and unformatted I/O."
      >
        <ComparisonTable />

        <StudyCard
          title="Key difference"
          description="Formatted I/O provides formatting and type conversions, whereas unformatted I/O directly handles characters or strings."
        />
      </StudyAccordion>

      <StudyAccordion
        number={5}
        question="Why is the address operator used with scanf()?"
      >
        <p>
          The address operator provides the memory address where scanf() should
          store the converted input value.
        </p>

        <CodeBlock
          language="c"
          code={`int age;
scanf("%d", &age);`}
        />

        <StudyCallout variant="warning">
          Passing an integer value instead of the required destination pointer
          can cause undefined behavior.
        </StudyCallout>
      </StudyAccordion>
    </div>
  );
}

// ========================================
// StudyQuiz showcase
// ========================================

function QuizQuestions() {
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

// ========================================
// Main application
// ========================================

export default function App() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  const [page, setPage] = useState(getPage);
  const [showOutput, setShowOutput] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);

  // Apply and persist theme.

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("study-theme", theme);
    } catch {
      // Storage is optional.
    }
  }, [theme]);

  // Handle hash-based navigation.

  useEffect(() => {
    const update = () => {
      setPage(getPage());
      setShowOutput(false);
      setAnswerOpen(false);

      window.scrollTo(0, 0);

      document.getElementById("main-content")?.focus({ preventScroll: true });
    };

    window.addEventListener("hashchange", update);

    return () => {
      window.removeEventListener("hashchange", update);
    };
  }, []);

  const index = allPages.findIndex((entry) => entry.id === page);

  const lesson = lessons.find((entry) => entry.id === page);

  const showcase = showcasePages.find((entry) => entry.id === page);

  const pageNavigation = (
    <LessonNavigation
      previous={index > 0 ? allPages[index - 1] : undefined}
      next={allPages[index + 1]}
    />
  );

  return (
    <AppShell
      brand="Learn"
      course={course}
      activeTopicId={lesson?.id ?? showcase?.id}
      overviewActive={page === "overview"}
      theme={theme}
      onThemeChange={setTheme}
    >
      {/* ========================================
          COURSE OVERVIEW
      ======================================== */}

      {page === "overview" && (
        <>
          <PageHeader
            title="Course overview"
            description="Explore the syllabus and learn C programming at your own pace."
          />

          <div className="min-w-0 space-y-6">
            <StudyCard
              title="About this course"
              description="Learn C programming through explanations, examples, tables, revision questions and interactive quizzes."
            />

            <StudyCallout variant="tip">
              Study each topic in sequence and attempt the practice questions
              before revealing their answers.
            </StudyCallout>

            <StudyList
              title="Learning objectives"
              items={[
                "Understand programming concepts.",
                "Write and execute C programs.",
                "Understand input and output.",
                "Develop problem-solving skills.",
              ]}
            />

            {syllabusUnits.map((unit) => (
              <StudyCard
                key={unit.id}
                title={`Unit ${unit.number} · ${unit.title}`}
                description={
                  <StudyList
                    items={unit.topics.map((topic) => (
                      <a key={topic.id} href={topic.href}>
                        {topic.title}
                      </a>
                    ))}
                  />
                }
              />
            ))}

            <StudyAccordion
              question="How should I use this platform?"
              defaultOpen
              showAnswerLabel={false}
              showLabel="Show guide"
              hideLabel="Hide guide"
            >
              <StudyList
                type="ordered"
                items={[
                  "Select a topic.",
                  "Read the explanation.",
                  "Study the examples.",
                  "Attempt the questions.",
                  "Review your answers.",
                ]}
              />
            </StudyAccordion>

            {/* Index of every component and the page that demonstrates it */}

            <section className="min-w-0 space-y-3">
              <StudyHeading id="component-index">Component showcase</StudyHeading>

              <StudyParagraph>
                These demo pages show every learning component. They are not
                part of the syllabus. The original components are also used
                throughout the lesson{" "}
                <StudyLink href="#formatted">
                  Formatted input and output
                </StudyLink>
                .
              </StudyParagraph>

              <StudyTable
                headers={["Demo page", "Components shown"]}
                rows={showcasePages.map((entry) => [
                  <StudyLink href={entry.href}>{entry.title}</StudyLink>,
                  entry.components.join(", "),
                ])}
                ariaLabel="Component showcase index"
              />
            </section>

            <LessonNavigation next={allPages[0]} />
          </div>
        </>
      )}

      {/* ========================================
          COMPONENT SHOWCASE PAGE
      ======================================== */}

      {showcase && (
        <>
          <PageHeader
            title={showcase.title}
            description={showcase.description}
            eyebrow="COMPONENT SHOWCASE"
            breadcrumbs={[
              {
                label: course.title,
                href: course.overviewHref,
              },
              {
                label: "Component showcase",
              },
              {
                label: showcase.title,
              },
            ]}
          />

          <div key={showcase.id} className="min-w-0 space-y-8">
            <showcase.Demo />
          </div>

          {pageNavigation}
        </>
      )}

      {/* ========================================
          LESSON PAGE
      ======================================== */}

      {lesson && (
        <>
          <PageHeader
            title={lesson.title}
            description={lesson.description}
            eyebrow={`TOPIC ${lesson.topic}`}
            breadcrumbs={[
              {
                label: course.title,
                href: course.overviewHref,
              },
              {
                label: `Unit ${lesson.unit}`,
              },
              {
                label: lesson.title,
              },
            ]}
          />

          <div key={lesson.id} className="min-w-0 space-y-6">
            <StudyCard title={lesson.heading} description={lesson.body} />

            {lesson.code && (
              <section className="min-w-0 space-y-3">
                <h2 className={headingClass}>Example</h2>

                <CodeBlock
                  language="c"
                  filename="main.c"
                  code={lesson.code}
                  output={lesson.output}
                />
              </section>
            )}

            {/* ========================================
                DATA TYPES
            ======================================== */}

            {lesson.id === "datatypes" && (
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
            )}

            {/* ========================================
                STREAMS
            ======================================== */}

            {lesson.id === "streams" && (
              <>
                <StudyList
                  title="Standard streams"
                  items={[
                    <code>stdin</code>,
                    <code>stdout</code>,
                    <code>stderr</code>,
                  ]}
                />

                <StandardStreamsTable />

                <StudyCallout variant="important">
                  A stream is an abstraction. It is not necessarily connected
                  directly to a physical device.
                </StudyCallout>

                <StudyList
                  title="How input works"
                  type="ordered"
                  items={[
                    "The user enters data.",
                    "Data becomes available through stdin.",
                    "An input function reads the data.",
                    "The converted value is stored in memory.",
                    "The program processes the value.",
                  ]}
                />

                <StudyAccordion question="Can streams be connected to files?">
                  Yes. Standard streams can be redirected to files, pipes and
                  other sources or destinations.
                </StudyAccordion>

                <StudyQuiz
                  question="Which stream receives standard input?"
                  options={[
                    { id: "a", label: "stdout" },
                    { id: "b", label: "stdin" },
                    { id: "c", label: "stderr" },
                  ]}
                  correctOptionId="b"
                  explanation="stdin is the standard input stream."
                />
              </>
            )}

            {/* ========================================
                FORMATTED I/O
                Complete component showcase
            ======================================== */}

            {lesson.id === "formatted" && (
              <>
                <StudyCallout variant="note" title="Before you begin">
                  The functions <code>printf()</code> and <code>scanf()</code>{" "}
                  are declared in the <code>&lt;stdio.h&gt;</code> header file.
                </StudyCallout>

                <StudyList
                  title="Features of formatted I/O"
                  items={[
                    <>
                      <strong>Format specifiers:</strong> Determine how values
                      are interpreted or displayed.
                    </>,
                    <>
                      <strong>Type conversions:</strong> Support different data
                      types.
                    </>,
                    <>
                      <strong>Formatting control:</strong> Control precision,
                      width and alignment.
                    </>,
                  ]}
                />

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Common format specifiers</h2>

                  <FormatSpecifierTable />
                </section>

                <StudyCallout variant="important">
                  Format specifiers must match the types expected by the input
                  or output function.
                </StudyCallout>

                <StudyList
                  title="How to use printf()"
                  type="ordered"
                  items={[
                    "Include the stdio.h header.",
                    "Write the function call.",
                    "Provide a format string.",
                    "Choose suitable format specifiers.",
                    "Provide the corresponding arguments.",
                  ]}
                />

                {/* Code without output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>General syntax</h2>

                  <CodeBlock
                    language="c"
                    code={'printf("format string", arguments);'}
                    showLineNumbers={false}
                  />
                </section>

                {/* Multiline output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Printing multiple values</h2>

                  <CodeBlock
                    language="c"
                    code={`int age = 25;
float marks = 85.5f;

printf("Age: %d\\n", age);
printf("Marks: %.1f\\n", marks);`}
                    output={`Age: 25
Marks: 85.5`}
                  />
                </section>

                {/* Callout with nested code */}

                <StudyCallout
                  variant="mistake"
                  title="Forgetting the address operator"
                >
                  <p>
                    When reading an integer, scanf() requires a pointer to the
                    destination variable.
                  </p>

                  <CodeBlock
                    language="c"
                    code={`int age;

// Incorrect
scanf("%d", age);

// Correct
scanf("%d", &age);`}
                  />

                  <p>The address operator provides the required pointer.</p>
                </StudyCallout>

                {/* Nested list */}

                <StudyList
                  title="Types of I/O functions"
                  type="ordered"
                  items={[
                    <>
                      <strong>Formatted I/O</strong>

                      <StudyList
                        items={[<code>printf()</code>, <code>scanf()</code>]}
                      />
                    </>,
                    <>
                      <strong>Unformatted I/O</strong>

                      <StudyList
                        items={[
                          <code>getchar()</code>,
                          <code>putchar()</code>,
                          <code>puts()</code>,
                        ]}
                      />
                    </>,
                  ]}
                />

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>
                    Formatted vs. unformatted I/O
                  </h2>

                  <ComparisonTable />
                </section>

                {/* List inside StudyCard */}

                <StudyCard
                  title="Common mistakes"
                  description={
                    <StudyList
                      items={[
                        "Incorrect format specifiers.",
                        "Missing arguments.",
                        "Incompatible data types.",
                        "Incorrect destination pointers.",
                      ]}
                    />
                  }
                />

                {/* Predict and reveal output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Predict the output</h2>

                  <p className={paragraphClass}>
                    Calculate the result before revealing the output.
                  </p>

                  <CodeBlock
                    language="c"
                    code={`int x = 15;
int y = 4;

printf("%d", x % y);`}
                    output="3"
                    showOutput={showOutput}
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowOutput((previous) => !previous)}
                  >
                    {showOutput ? "Hide output" : "Reveal output"}
                  </Button>
                </section>

                {/* Revision accordions */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Revision questions</h2>

                  <RevisionQuestions />
                </section>

                {/* Custom accordion labels */}

                <StudyAccordion
                  question="Need a hint?"
                  showLabel="Show hint"
                  hideLabel="Hide hint"
                  showAnswerLabel={false}
                >
                  <StudyCallout variant="tip" showTitle={false}>
                    A format specifier tells the function how a value should be
                    interpreted or displayed.
                  </StudyCallout>
                </StudyAccordion>

                {/* Controlled accordion */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Practice exercise</h2>

                  <p className={paragraphClass}>
                    Write a program to calculate the area of a rectangle.
                  </p>

                  <StudyAccordion
                    question="View the solution"
                    open={answerOpen}
                    onOpenChange={setAnswerOpen}
                    showLabel="Show solution"
                    hideLabel="Hide solution"
                    showAnswerLabel={false}
                  >
                    <CodeBlock
                      language="c"
                      code={`#include <stdio.h>

int main(void) {
    int length = 10;
    int width = 5;

    printf("Area = %d", length * width);

    return 0;
}`}
                      output="Area = 50"
                    />
                  </StudyAccordion>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAnswerOpen((previous) => !previous)}
                  >
                    {answerOpen ? "Close solution" : "Open solution"}
                  </Button>
                </section>

                {/* MCQ showcase */}

                <section className="min-w-0 space-y-4">
                  <h2 className={headingClass}>Check your understanding</h2>

                  <QuizQuestions />
                </section>

                {/* Quiz inside accordion */}

                <StudyAccordion
                  question="Ready for another challenge?"
                  showLabel="Show question"
                  hideLabel="Hide question"
                  showAnswerLabel={false}
                >
                  <StudyQuiz
                    question={
                      <>
                        <p>Predict the output.</p>

                        <CodeBlock
                          language="c"
                          code={'printf("%d", 10 / 3);'}
                          showCopyButton={false}
                          showLineNumbers={false}
                        />
                      </>
                    }
                    options={[
                      { id: "a", label: "3.33" },
                      { id: "b", label: "3" },
                      { id: "c", label: "4" },
                      { id: "d", label: "1" },
                    ]}
                    correctOptionId="b"
                    explanation="Integer division discards the fractional part, producing 3."
                  />
                </StudyAccordion>

                {/* Continued numbering */}

                <StudyList
                  title="Additional practice questions"
                  type="ordered"
                  start={6}
                  items={[
                    "Explain the purpose of scanf().",
                    "Write a program to calculate an average.",
                    "Differentiate between %d and %f.",
                  ]}
                />

                {/* All six StudyCallout variants */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Important notes and tips</h2>

                  <CalloutExamples />
                </section>

                <StudyCard
                  title="Key takeaways"
                  description={
                    <StudyList
                      items={[
                        "Formatted I/O controls data representation.",
                        "Format specifiers must match argument types.",
                        "printf() displays formatted output.",
                        "scanf() reads formatted input.",
                      ]}
                    />
                  }
                />
              </>
            )}

            {/* ========================================
                UNFORMATTED I/O
            ======================================== */}

            {lesson.id === "unformatted" && (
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
            )}

            {/* ========================================
                REVISION PAGE
            ======================================== */}

            {lesson.id === "revision" && (
              <>
                <StudyCallout variant="exam">
                  Attempt each question without looking at its answer first.
                </StudyCallout>

                <RevisionQuestions />
              </>
            )}

            {/* ========================================
                MCQ PAGE
            ======================================== */}

            {lesson.id === "quiz" && (
              <>
                <StudyCallout variant="tip">
                  Read the explanation even if your selected answer is correct.
                </StudyCallout>

                <QuizQuestions />
              </>
            )}

            {/* ========================================
                CALLOUT SHOWCASE PAGE
            ======================================== */}

            {lesson.id === "callouts" && (
              <>
                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>All callout variants</h2>

                  <CalloutExamples />
                </section>

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>
                    Custom and composable callouts
                  </h2>

                  <AdvancedCalloutExamples />
                </section>

                {/* Callout inside StudyCard */}

                <StudyCard
                  title="Programming best practices"
                  description={
                    <StudyCallout variant="tip">
                      Write readable code using consistent indentation and
                      descriptive variable names.
                    </StudyCallout>
                  }
                />

                {/* Accordion inside callout */}

                <StudyCallout variant="exam" title="Practice question">
                  <StudyAccordion question="Why are format specifiers important?">
                    They allow formatted input and output functions to interpret
                    and represent values appropriately.
                  </StudyAccordion>
                </StudyCallout>

                {/* Quiz inside callout */}

                <StudyCallout
                  variant="important"
                  title="Test your understanding"
                >
                  <StudyQuiz
                    question="Which operator compares two values for equality?"
                    options={[
                      { id: "a", label: "=" },
                      { id: "b", label: "==" },
                      { id: "c", label: "!=" },
                    ]}
                    correctOptionId="b"
                    explanation="The equality operator == checks whether two values are equal."
                  />
                </StudyCallout>
              </>
            )}
          </div>

          {pageNavigation}
        </>
      )}
    </AppShell>
  );
}
