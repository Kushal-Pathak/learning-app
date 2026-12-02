import { useEffect, useState } from "react";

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
} from "@/components/learning";

import { Button } from "@/components/ui/button";

// ========================================
// Sample lesson data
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
    unit: "03",
    topic: "3.3",
    description:
      "Learn how to read and write characters without format specifiers.",
    heading: "What is unformatted I/O?",
    body: "Unformatted input and output functions read or write data without requiring format specifiers.",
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

  return id === "overview" || lessons.some((lesson) => lesson.id === id)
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
      activeTopicId={lesson?.id}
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
              description="This course introduces the fundamentals of C programming through explanations, practical examples, comparison tables and exercises."
            />

            <StudyList
              title="Learning objectives"
              items={[
                "Understand fundamental programming concepts.",
                "Write and execute basic C programs.",
                "Understand input and output operations.",
                "Develop logical problem-solving skills.",
              ]}
            />

            {course.units.map((unit) => (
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

            <StudyList
              type="ordered"
              title="Steps to execute a C program"
              items={[
                <>
                  <strong>Write:</strong> Create the source code using a text
                  editor.
                </>,
                <>
                  <strong>Save:</strong> Save the file with the <code>.c</code>{" "}
                  extension.
                </>,
                <>
                  <strong>Compile:</strong> Translate the source code into
                  object code.
                </>,
                <>
                  <strong>Link:</strong> Combine object code with the required
                  libraries.
                </>,
                <>
                  <strong>Execute:</strong> Run the executable program.
                </>,
              ]}
            />

            <LessonNavigation next={lessons[0]} />
          </div>
        </>
      )}

      {/* ========================================
          LESSON CONTENT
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

          <div className="min-w-0 space-y-6">
            {/* StudyCard */}

            <StudyCard title={lesson.heading} description={lesson.body} />

            {/* CodeBlock */}

            <section className="min-w-0 space-y-3">
              <h2 className={headingClass}>Example</h2>

              <CodeBlock
                language="c"
                filename="main.c"
                code={lesson.code}
                output={lesson.output}
              />
            </section>

            {/* ========================================
                DATA TYPES
            ======================================== */}

            {lesson.id === "datatypes" && (
              <>
                <StudyTable
                  headers={["Data type", "Size", "Description", "Example"]}
                  rows={[
                    [
                      <code>char</code>,
                      "1 byte",
                      "Character",
                      <code>'A'</code>,
                    ],
                    [<code>int</code>, "4 bytes", "Integer", <code>25</code>],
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
                      <code>3.14159</code>,
                    ],
                    [<code>void</code>, "—", "Represents no value", "—"],
                  ]}
                  caption="Sizes shown are typical and may vary depending on the system."
                />

                <StudyList
                  title="Types of data"
                  items={[
                    <>
                      <strong>Integer:</strong> Stores whole numbers.
                    </>,
                    <>
                      <strong>Floating-point:</strong> Stores numbers with
                      fractional parts.
                    </>,
                    <>
                      <strong>Character:</strong> Stores character values.
                    </>,
                    <>
                      <strong>Void:</strong> Represents the absence of a value.
                    </>,
                  ]}
                />
              </>
            )}

            {/* ========================================
                STREAMS
            ======================================== */}

            {lesson.id === "streams" && (
              <>
                <StudyList
                  title="Standard streams in C"
                  items={[
                    <>
                      <code>stdin</code> — Standard input stream.
                    </>,
                    <>
                      <code>stdout</code> — Standard output stream.
                    </>,
                    <>
                      <code>stderr</code> — Standard error stream.
                    </>,
                  ]}
                />

                <StudyTable
                  headers={["Stream", "Full name", "Purpose"]}
                  rows={[
                    [
                      <code>stdin</code>,
                      "Standard input",
                      "Receives input data.",
                    ],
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

                <StudyList
                  title="How input works"
                  type="ordered"
                  items={[
                    "The user enters data using the keyboard.",
                    "The input is made available through the standard input stream.",
                    "An input function reads the data.",
                    "The converted value is stored in program memory.",
                    "The program processes the stored value.",
                  ]}
                />
              </>
            )}

            {/* ========================================
                FORMATTED I/O — Component showcase
            ======================================== */}

            {lesson.id === "formatted" && (
              <>
                {/* Formatted bullet points */}

                <StudyList
                  title="Features of formatted I/O"
                  items={[
                    <>
                      <strong>Format specifiers:</strong> Define how values are
                      interpreted or displayed.
                    </>,
                    <>
                      <strong>Type conversions:</strong> Support integers,
                      floating-point values, characters and strings.
                    </>,
                    <>
                      <strong>Formatting control:</strong> Allow control over
                      precision, field width and alignment.
                    </>,
                    <>
                      <strong>Standard functions:</strong> Common functions
                      include <code>printf()</code> and <code>scanf()</code>.
                    </>,
                  ]}
                />

                {/* StudyTable */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Common format specifiers</h2>

                  <p className={paragraphClass}>
                    The following format specifiers are commonly used with
                    printf().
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
                      [
                        <code>%c</code>,
                        <code>int</code>,
                        "Character",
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
                        "Hexadecimal",
                        "255u",
                        "ff",
                      ],
                    ]}
                    caption="These examples demonstrate printf() format specifiers."
                  />
                </section>

                {/* Numbered list */}

                <StudyList
                  type="ordered"
                  title="How to use printf()"
                  items={[
                    <>
                      Include the <code>&lt;stdio.h&gt;</code> header file.
                    </>,
                    <>
                      Write the <code>printf()</code> function call.
                    </>,
                    "Provide a format string.",
                    "Choose suitable format specifiers.",
                    "Provide the corresponding arguments.",
                  ]}
                />

                {/* CodeBlock without output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>General syntax</h2>

                  <CodeBlock
                    language="c"
                    code={'printf("format string", arguments);'}
                    showLineNumbers={false}
                  />
                </section>

                {/* CodeBlock with multiline output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Printing multiple values</h2>

                  <CodeBlock
                    language="c"
                    filename="main.c"
                    code={`int age = 25;
float marks = 85.5f;

printf("Age: %d\\n", age);
printf("Marks: %.1f\\n", marks);`}
                    output={`Age: 25
Marks: 85.5`}
                  />
                </section>

                {/* Nested lists */}

                <StudyList
                  title="Types of input and output functions"
                  type="ordered"
                  items={[
                    <>
                      <strong>Formatted I/O</strong>

                      <StudyList
                        items={[
                          <>
                            <code>printf()</code> — Displays formatted output.
                          </>,
                          <>
                            <code>scanf()</code> — Reads formatted input.
                          </>,
                        ]}
                      />
                    </>,
                    <>
                      <strong>Unformatted I/O</strong>

                      <StudyList
                        items={[
                          <>
                            <code>getchar()</code> — Reads a character.
                          </>,
                          <>
                            <code>putchar()</code> — Writes a character.
                          </>,
                          <>
                            <code>puts()</code> — Displays a string followed by
                            a newline.
                          </>,
                        ]}
                      />
                    </>,
                  ]}
                />

                {/* Comparison table */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>
                    Formatted vs. unformatted I/O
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
                </section>

                {/* List inside StudyCard */}

                <StudyCard
                  title="Common mistakes to avoid"
                  description={
                    <StudyList
                      items={[
                        "Using incorrect format specifiers.",
                        "Providing too few arguments.",
                        "Passing incompatible data types.",
                        <>
                          Forgetting the address operator <code>&amp;</code>{" "}
                          when required by scanf().
                        </>,
                      ]}
                    />
                  }
                />

                {/* State-controlled output */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Predict the output</h2>

                  <p className={paragraphClass}>
                    Try to calculate the result before revealing the output.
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

                {/* Numbered revision questions */}

                <StudyList
                  type="ordered"
                  title="Revision questions"
                  items={[
                    "What is formatted input and output?",
                    "Explain the purpose of format specifiers.",
                    "Differentiate between printf() and scanf().",
                  ]}
                />

                {/* Continued numbering */}

                <StudyList
                  type="ordered"
                  start={4}
                  items={[
                    "Differentiate between formatted and unformatted I/O.",
                    "Write a C program to accept two integers and display their sum.",
                  ]}
                />

                {/* Summary */}

                <StudyCard
                  title="Key takeaways"
                  description={
                    <StudyList
                      items={[
                        "Formatted I/O provides control over data representation.",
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
                    "Supports direct character and string operations.",
                    "Provides simple input and output functions.",
                  ]}
                />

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

                <StudyCard
                  title="Remember"
                  description="Unlike formatted I/O functions, these functions operate on characters or strings without requiring format specifiers."
                />
              </>
            )}
          </div>

          <LessonNavigation
            previous={lessons[index - 1]}
            next={lessons[index + 1]}
          />
        </>
      )}
    </AppShell>
  );
}
