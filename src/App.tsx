import { useEffect, useState } from "react";

import {
  AppShell,
  PageHeader,
  LessonNavigation,
  type Course,
  type Theme,
} from "@/components/layout";

import { StudyCard, CodeBlock, StudyTable } from "@/components/learning";

import { Button } from "@/components/ui/button";

// ========================================
// Sample course content
// ========================================

const lessons = [
  {
    id: "streams",
    title: "Introduction to streams",
    href: "#streams",
    description:
      "Understand how data flows between a program and input or output devices.",
    heading: "What is a stream?",
    body: "A stream is a logical sequence of data flowing between a program and a source or destination, such as a keyboard, screen or file.",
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
    description:
      "Learn how to read and display data using format specifiers in C.",
    heading: "What is formatted I/O?",
    body: "Formatted input and output allow a program to read and display data in a specified format using functions such as scanf() and printf().",
    code: `#include <stdio.h>

int main(void) {
    int a = 10;
    int b = 20;
    int sum = a + b;

    // Display the result
    printf("Sum = %d\\n", sum);

    return 0;
}`,
    output: "Sum = 30",
  },
  {
    id: "unformatted",
    title: "Unformatted input and output",
    href: "#unformatted",
    description:
      "Learn how to read and write characters without format specifiers.",
    heading: "What is unformatted I/O?",
    body: "Unformatted input and output functions read or write data without requiring format specifiers. Examples include getchar(), putchar() and puts().",
    code: `#include <stdio.h>

int main(void) {
    int ch;

    printf("Enter a character: ");
    ch = getchar();

    putchar(ch);

    return 0;
}`,
    output: `Enter a character: A
A`,
  },
];

const course: Course = {
  title: "C Programming",
  subtitle: "BCA · Semester I",
  overviewHref: "#overview",
  units: [
    {
      id: "fundamentals",
      number: "02",
      title: "Fundamentals of C",
      topics: [
        {
          id: "datatypes",
          title: "Data types",
          href: "#datatypes",
        },
      ],
    },
    {
      id: "io",
      number: "03",
      title: "Input and output",
      topics: lessons,
    },
  ],
};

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

  return id === "overview" ||
    id === "datatypes" ||
    lessons.some((lesson) => lesson.id === id)
    ? id
    : "formatted";
}

// ========================================
// Shared preview styles
// ========================================

const headingClass = "text-lg font-bold text-[color:var(--study-heading)]";

const paragraphClass =
  "text-[15px] leading-[1.75] text-[color:var(--study-description)]";

// ========================================
// App
// ========================================

export default function App() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  const [page, setPage] = useState(getPage);
  const [showOutput, setShowOutput] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("study-theme", theme);
    } catch {
      // Storage is optional.
    }
  }, [theme]);

  useEffect(() => {
    const update = () => {
      setPage(getPage());
      setShowOutput(false);
      window.scrollTo(0, 0);

      document.getElementById("main-content")?.focus({ preventScroll: true });
    };

    window.addEventListener("hashchange", update);

    return () => {
      window.removeEventListener("hashchange", update);
    };
  }, []);

  const index = lessons.findIndex((lesson) => lesson.id === page);

  const lesson = lessons[index];

  return (
    <AppShell
      brand="Learn"
      course={course}
      activeTopicId={page === "overview" ? undefined : page}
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

          <div className="space-y-6">
            <StudyCard
              title="About this course"
              description="This course introduces the fundamentals of C programming through explanations, practical examples, comparison tables and exercises."
            />

            {course.units.map((unit) => (
              <StudyCard
                key={unit.id}
                title={`Unit ${unit.number} · ${unit.title}`}
                description={
                  <ul className="space-y-3">
                    {unit.topics.map((topic) => (
                      <li key={topic.id}>
                        <a
                          href={topic.href}
                          className="font-medium text-[color:var(--study-accent)] hover:underline"
                        >
                          {topic.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                }
              />
            ))}
          </div>
        </>
      )}

      {/* ========================================
          DATA TYPES LESSON
      ======================================== */}

      {page === "datatypes" && (
        <>
          <PageHeader
            title="Data types in C"
            eyebrow="UNIT 02"
            description="Understand the different types of data that can be stored and manipulated in a C program."
            breadcrumbs={[
              {
                label: course.title,
                href: "#overview",
              },
              { label: "Unit 02" },
              { label: "Data types" },
            ]}
          />

          <div className="min-w-0 space-y-6">
            <StudyCard
              title="What is a data type?"
              description="A data type specifies the kind of value a variable can store, its representation and the operations that can be performed on it."
            />

            <section className="min-w-0 space-y-3">
              <h2 className={headingClass}>Basic data types</h2>

              <StudyTable
                headers={["Data type", "Size", "Description", "Example"]}
                rows={[
                  [<code>char</code>, "1 byte", "Character", <code>'A'</code>],
                  [<code>int</code>, "4 bytes", "Integer", <code>25</code>],
                  [
                    <code>float</code>,
                    "4 bytes",
                    "Single-precision floating-point number",
                    <code>3.14f</code>,
                  ],
                  [
                    <code>double</code>,
                    "8 bytes",
                    "Double-precision floating-point number",
                    <code>3.14159</code>,
                  ],
                  [
                    <code>void</code>,
                    "—",
                    "Represents the absence of a value",
                    "—",
                  ],
                ]}
                caption="The listed sizes are typical. Actual sizes may depend on the compiler and system architecture."
              />
            </section>

            <section className="min-w-0 space-y-3">
              <h2 className={headingClass}>Variable declaration</h2>

              <CodeBlock
                language="c"
                filename="main.c"
                code={`int age = 25;
float marks = 85.5f;
char grade = 'A';
double pi = 3.14159265;`}
              />
            </section>

            <StudyCard
              title="Remember"
              description="Choose a data type according to the kind of value you want to store and the precision or range required by your program."
            />
          </div>

          <LessonNavigation next={lessons[0]} />
        </>
      )}

      {/* ========================================
          INPUT AND OUTPUT LESSONS
      ======================================== */}

      {lesson && (
        <>
          <PageHeader
            title={lesson.title}
            description={lesson.description}
            eyebrow={`TOPIC 3.${index + 1}`}
            breadcrumbs={[
              {
                label: course.title,
                href: course.overviewHref,
              },
              { label: "Unit 03" },
              { label: lesson.title },
            ]}
          />

          <div className="min-w-0 space-y-6">
            {/* StudyCard: basic definition */}

            <StudyCard title={lesson.heading} description={lesson.body} />

            {/* CodeBlock: complete program */}

            <section className="min-w-0 space-y-3">
              <h2 className={headingClass}>Example program</h2>

              <p className={paragraphClass}>
                Study the following program and observe its sample output.
              </p>

              <CodeBlock
                language="c"
                filename="main.c"
                code={lesson.code}
                output={lesson.output}
              />
            </section>

            {/* Streams reference table */}

            {lesson.id === "streams" && (
              <section className="min-w-0 space-y-3">
                <h2 className={headingClass}>Standard streams in C</h2>

                <StudyTable
                  headers={["Stream", "Full name", "Purpose"]}
                  rows={[
                    [
                      <code>stdin</code>,
                      "Standard input",
                      "Receives input, typically from the keyboard.",
                    ],
                    [
                      <code>stdout</code>,
                      "Standard output",
                      "Displays normal program output.",
                    ],
                    [
                      <code>stderr</code>,
                      "Standard error",
                      "Displays error messages and diagnostics.",
                    ],
                  ]}
                />
              </section>
            )}

            {/* ========================================
                FORMATTED I/O COMPONENT SHOWCASE
            ======================================== */}

            {lesson.id === "formatted" && (
              <>
                {/* StudyCard: formatted React content */}

                <StudyCard
                  title="Understanding printf()"
                  description={
                    <p>
                      The <strong>printf()</strong> function displays formatted
                      output. The <code>%d</code> format specifier displays
                      integer values in decimal form.
                    </p>
                  }
                />

                {/* StudyTable: wide table */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Common format specifiers</h2>

                  <p className={paragraphClass}>
                    Format specifiers determine how values are interpreted and
                    displayed by the printf() function.
                  </p>

                  <StudyTable
                    headers={[
                      "Specifier",
                      "Data type",
                      "Purpose",
                      "Example",
                      "Output",
                    ]}
                    rows={[
                      [
                        <code>%d</code>,
                        <code>int</code>,
                        "Decimal integer",
                        25,
                        25,
                      ],
                      [
                        <code>%f</code>,
                        <code>double</code>,
                        "Floating-point number",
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
                      [
                        <code>%c</code>,
                        <code>int</code>,
                        "Single character",
                        "'A'",
                        "A",
                      ],
                      [
                        <code>%s</code>,
                        <code>char *</code>,
                        "String",
                        '"Hello"',
                        "Hello",
                      ],
                      [
                        <code>%x</code>,
                        <code>unsigned int</code>,
                        "Hexadecimal number",
                        "255u",
                        "ff",
                      ],
                    ]}
                    caption="These examples demonstrate printf() format specifiers."
                    ariaLabel="C programming format specifiers"
                  />
                </section>

                {/* CodeBlock: without output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>General syntax</h2>

                  <CodeBlock
                    language="c"
                    code={'printf("format string", arguments);'}
                    showLineNumbers={false}
                  />
                </section>

                {/* CodeBlock: multiline output */}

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

                {/* StudyTable: comparison */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>
                    Difference between formatted and unformatted I/O
                  </h2>

                  <StudyTable
                    headers={["Basis", "Formatted I/O", "Unformatted I/O"]}
                    rows={[
                      [
                        <strong>Format specifiers</strong>,
                        "Required for value conversions",
                        "Not required",
                      ],
                      [
                        <strong>Functions</strong>,
                        <code>printf(), scanf()</code>,
                        <code>getchar(), putchar()</code>,
                      ],
                      [
                        <strong>Control</strong>,
                        "Greater control over formatting",
                        "Direct character or string operations",
                      ],
                      [
                        <strong>Example</strong>,
                        <code>{'printf("%d", 25);'}</code>,
                        <code>{"putchar('A');"}</code>,
                      ],
                    ]}
                  />
                </section>

                {/* CodeBlock: state-controlled output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Predict the output</h2>

                  <p className={paragraphClass}>
                    What will the following code display? Try to calculate the
                    result before revealing the output.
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
                    onClick={() => setShowOutput((prev) => !prev)}
                  >
                    {showOutput ? "Hide output" : "Reveal output"}
                  </Button>
                </section>

                {/* StudyCard: summary */}

                <StudyCard
                  title="Key takeaway"
                  description="Use appropriate format specifiers according to the type of data you want to display. For example, use %d for int and %f for floating-point values passed as double."
                />
              </>
            )}

            {/* Unformatted I/O reference table */}

            {lesson.id === "unformatted" && (
              <section className="min-w-0 space-y-3">
                <h2 className={headingClass}>
                  Common unformatted I/O functions
                </h2>

                <StudyTable
                  headers={["Function", "Purpose", "Syntax"]}
                  rows={[
                    [
                      <code>getchar()</code>,
                      "Reads a single character",
                      <code>getchar();</code>,
                    ],
                    [
                      <code>putchar()</code>,
                      "Writes a single character",
                      <code>putchar(ch);</code>,
                    ],
                    [
                      <code>puts()</code>,
                      "Writes a string followed by a newline",
                      <code>{'puts("Hello");'}</code>,
                    ],
                    [
                      <code>fgets()</code>,
                      "Reads a string with a size limit",
                      <code>fgets(str, size, stdin);</code>,
                    ],
                  ]}
                />
              </section>
            )}
          </div>

          <LessonNavigation
            previous={
              index === 0 ? course.units[0].topics[0] : lessons[index - 1]
            }
            next={lessons[index + 1]}
          />
        </>
      )}
    </AppShell>
  );
}
