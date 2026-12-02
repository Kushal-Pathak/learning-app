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
  StudyAccordion,
  StudyQuiz,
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
      "Test your knowledge through multiple-choice questions with detailed explanations.",
    heading: "Check your knowledge",
    body: "Select the best answer for each question. After submission, review the explanation to understand why the answer is correct.",
    code: "",
    output: undefined,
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
// Shared styles
// ========================================

const headingClass = "text-lg font-bold text-[color:var(--study-heading)]";

const paragraphClass =
  "text-[15px] leading-[1.75] text-[color:var(--study-description)]";

// ========================================
// Reusable sample tables
// ========================================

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

function ComparisonTable() {
  return (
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

// ========================================
// Revision questions
// ========================================

function RevisionQuestions() {
  return (
    <div className="min-w-0 space-y-2.5">
      <StudyAccordion number={1} question="What is a stream in C programming?">
        <p>
          A <strong>stream</strong> is a logical sequence of data flowing
          between a program and a source or destination.
        </p>
      </StudyAccordion>

      <StudyAccordion
        number={2}
        question="What are the three standard streams in C?"
      >
        <StudyList
          items={[
            <>
              <code>stdin</code> — Standard input.
            </>,
            <>
              <code>stdout</code> — Standard output.
            </>,
            <>
              <code>stderr</code> — Standard error.
            </>,
          ]}
        />

        <StandardStreamsTable />
      </StudyAccordion>

      <StudyAccordion
        number={3}
        question="Write a C program to add two integers."
      >
        <p>
          Declare two integer variables, calculate their sum and display the
          result.
        </p>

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
            "Add the values using the + operator.",
            "Display the result using printf().",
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
          description="Formatted I/O supports formatting and type conversions, whereas unformatted I/O directly processes characters or strings."
        />
      </StudyAccordion>

      <StudyAccordion
        number={5}
        question={
          <>
            Why is the address operator <code>&amp;</code> used with scanf()?
          </>
        }
      >
        <p>
          The address operator provides the memory address of a variable so that
          scanf() can store the converted input value there.
        </p>

        <CodeBlock
          language="c"
          code={`int age;
scanf("%d", &age);`}
        />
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
      {/* Quiz 1: Basic text question */}

      <StudyQuiz
        number={1}
        question="Which function is used to display formatted output in C?"
        options={[
          { id: "a", label: <code>scanf()</code> },
          { id: "b", label: <code>printf()</code> },
          { id: "c", label: <code>getchar()</code> },
          { id: "d", label: <code>fgets()</code> },
        ]}
        correctOptionId="b"
        explanation={
          <p>
            The <code>printf()</code> function is used to display formatted
            output on the standard output stream.
          </p>
        }
      />

      {/* Quiz 2: Code-based question */}

      <StudyQuiz
        number={2}
        question={
          <>
            <p>What will be the output of the following C statement?</p>

            <CodeBlock
              language="c"
              code={'printf("%d", 17 % 5);'}
              showCopyButton={false}
              showLineNumbers={false}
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
            <p>
              The remainder operator <code>%</code> returns the remainder of
              integer division.
            </p>

            <StudyList
              items={[
                "Dividend = 17",
                "Divisor = 5",
                "Quotient = 3",
                "Remainder = 2",
              ]}
            />

            <CodeBlock
              language="text"
              code={`17 = (5 × 3) + 2

17 % 5 = 2`}
              showCopyButton={false}
              showLineNumbers={false}
            />
          </>
        }
      />

      {/* Quiz 3: Long answer options */}

      <StudyQuiz
        number={3}
        question="Why is the address operator (&) required when reading an integer variable using scanf()?"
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
              "It provides the memory address where the converted input value should be stored.",
          },
          {
            id: "d",
            label: "It increases the memory allocated to the variable.",
          },
        ]}
        correctOptionId="c"
        explanation={
          <>
            <p>
              scanf() requires a pointer to the destination object. The address
              operator supplies that pointer for an ordinary integer variable.
            </p>

            <CodeBlock
              language="c"
              code={`int age;
scanf("%d", &age);`}
            />

            <StudyCard
              title="Remember"
              description="Without the correct destination pointer, scanf() cannot safely store the converted value."
            />
          </>
        }
      />

      {/* Quiz 4: Explanation with a table */}

      <StudyQuiz
        number={4}
        question="Which standard stream is used for normal program output?"
        options={[
          { id: "a", label: <code>stdin</code> },
          { id: "b", label: <code>stdout</code> },
          { id: "c", label: <code>stderr</code> },
        ]}
        correctOptionId="b"
        explanation={
          <>
            <p>The stdout stream is used for normal program output.</p>

            <StandardStreamsTable />
          </>
        }
      />

      {/* Quiz 5: Formatted answer options */}

      <StudyQuiz
        number={5}
        question="Which format specifier displays a floating-point number with exactly two digits after the decimal point?"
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
              The precision specification <code>.2</code> tells printf() to
              display two digits after the decimal point when used with the f
              conversion.
            </p>

            <CodeBlock
              language="c"
              code={`double pi = 3.14159;

printf("%.2f", pi);`}
              output="3.14"
            />
          </>
        }
      />

      {/* Quiz 6: Two options and retry disabled */}

      <StudyQuiz
        number={6}
        question="The printf() function is declared in which header file?"
        options={[
          {
            id: "stdio",
            label: <code>{"<stdio.h>"}</code>,
          },
          {
            id: "stdlib",
            label: <code>{"<stdlib.h>"}</code>,
          },
        ]}
        correctOptionId="stdio"
        explanation="The stdio.h header declares standard input and output functions, including printf() and scanf()."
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
              description="Learn C programming through structured explanations, examples, comparison tables, revision questions and interactive quizzes."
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
                  "Select a topic from the course navigation.",
                  "Read the explanation carefully.",
                  "Study the programming examples.",
                  "Practice the revision questions.",
                  "Attempt the multiple-choice quizzes.",
                  "Review the explanations for each answer.",
                ]}
              />
            </StudyAccordion>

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
              { label: `Unit ${lesson.unit}` },
              { label: lesson.title },
            ]}
          />

          <div key={lesson.id} className="min-w-0 space-y-6">
            {/* Basic StudyCard */}

            <StudyCard title={lesson.heading} description={lesson.body} />

            {/* Basic CodeBlock */}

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
                      [<code>void</code>, "—", "No value", "—"],
                    ]}
                    caption="These sizes are typical and may vary by system."
                  />
                </section>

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
                      <strong>Character:</strong> Stores character values.
                    </>,
                  ]}
                />

                <StudyAccordion question="What is the difference between int and float?">
                  <p>
                    int represents whole numbers, whereas float represents
                    floating-point numbers with limited precision.
                  </p>

                  <CodeBlock
                    language="c"
                    code={`int age = 25;
float price = 25.5f;`}
                  />
                </StudyAccordion>

                <StudyQuiz
                  number={1}
                  question="Which data type is suitable for storing a value such as 25.5?"
                  options={[
                    { id: "a", label: <code>int</code> },
                    { id: "b", label: <code>char</code> },
                    { id: "c", label: <code>float</code> },
                    { id: "d", label: <code>void</code> },
                  ]}
                  correctOptionId="c"
                  explanation="The float data type can represent floating-point numbers, including values with fractional parts."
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

                <StudyAccordion question="Is a stream always connected to a physical device?">
                  No. Streams can also be associated with files, pipes and other
                  sources or destinations.
                </StudyAccordion>

                <StudyQuiz
                  question="Which stream is normally used for receiving input?"
                  options={[
                    { id: "a", label: "stdout" },
                    { id: "b", label: "stdin" },
                    { id: "c", label: "stderr" },
                  ]}
                  correctOptionId="b"
                  explanation="stdin is the standard input stream through which a program receives input data."
                />
              </>
            )}

            {/* ========================================
                FORMATTED I/O
                Complete component showcase
            ======================================== */}

            {lesson.id === "formatted" && (
              <>
                {/* Formatted bullet points */}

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
                    <>
                      <strong>Standard functions:</strong> Include{" "}
                      <code>printf()</code> and <code>scanf()</code>.
                    </>,
                  ]}
                />

                {/* Responsive reference table */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Common format specifiers</h2>

                  <p className={paragraphClass}>
                    These format specifiers determine how printf() displays
                    values.
                  </p>

                  <FormatSpecifierTable />
                </section>

                {/* Numbered list */}

                <StudyList
                  title="How to use printf()"
                  type="ordered"
                  items={[
                    <>
                      Include the <code>&lt;stdio.h&gt;</code> header file.
                    </>,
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

                {/* Multiline code and output */}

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

                {/* Comparison table */}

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
                        "Using incorrect format specifiers.",
                        "Providing too few arguments.",
                        "Passing incompatible data types.",
                        "Forgetting the address operator when required by scanf().",
                      ]}
                    />
                  }
                />

                {/* State-controlled program output */}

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

                {/* StudyAccordion showcase */}

                <section className="min-w-0 space-y-3">
                  <h2 className={headingClass}>Revision questions</h2>

                  <p className={paragraphClass}>
                    Try answering each question before revealing its solution.
                  </p>

                  <RevisionQuestions />
                </section>

                {/* Customized accordion labels */}

                <StudyAccordion
                  question="Need a hint for understanding format specifiers?"
                  showLabel="Show hint"
                  hideLabel="Hide hint"
                  showAnswerLabel={false}
                >
                  Think of a format specifier as an instruction that tells
                  printf() how to interpret and display a value.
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
                      filename="main.c"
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

                {/* Continued numbering */}

                <StudyList
                  title="Additional practice questions"
                  type="ordered"
                  start={6}
                  items={[
                    "Explain the purpose of scanf().",
                    "Write a program to calculate the average of three numbers.",
                    "Differentiate between %d and %f.",
                  ]}
                />

                {/* ========================================
                    StudyQuiz showcase
                ======================================== */}

                <section className="min-w-0 space-y-4">
                  <div className="space-y-2">
                    <h2 className={headingClass}>Check your understanding</h2>

                    <p className={paragraphClass}>
                      Select the correct answer and review the explanation after
                      submitting your response.
                    </p>
                  </div>

                  <QuizQuestions />
                </section>

                {/* Quiz inside accordion */}

                <StudyAccordion
                  question="Ready for an additional challenge?"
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
                    explanation="Both operands are integers, so integer division is performed. The fractional part is discarded, resulting in 3."
                  />
                </StudyAccordion>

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

                <StudyAccordion question="Differentiate between getchar() and putchar().">
                  <StudyList
                    items={[
                      "getchar() reads a character from standard input.",
                      "putchar() writes a character to standard output.",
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
                  question="Which function reads a single character from standard input?"
                  options={[
                    {
                      id: "a",
                      label: <code>putchar()</code>,
                    },
                    {
                      id: "b",
                      label: <code>printf()</code>,
                    },
                    {
                      id: "c",
                      label: <code>getchar()</code>,
                    },
                    {
                      id: "d",
                      label: <code>puts()</code>,
                    },
                  ]}
                  correctOptionId="c"
                  explanation="getchar() reads the next character from stdin, returning its value as an int or EOF when appropriate."
                />
              </>
            )}

            {/* ========================================
                DEDICATED REVISION PAGE
            ======================================== */}

            {lesson.id === "revision" && (
              <>
                <RevisionQuestions />

                <StudyCard
                  title="Revision tip"
                  description="Focus on understanding why each answer is correct rather than simply memorizing it."
                />
              </>
            )}

            {/* ========================================
                DEDICATED MCQ PAGE
            ======================================== */}

            {lesson.id === "quiz" && (
              <>
                <QuizQuestions />

                <StudyCard
                  title="Keep practicing"
                  description="Review the explanations for both correct and incorrect responses. Understanding the reasoning is more valuable than memorizing the answer."
                />
              </>
            )}
          </div>

          {/* Previous and next lesson */}

          <LessonNavigation
            previous={index > 0 ? lessons[index - 1] : undefined}
            next={lessons[index + 1]}
          />
        </>
      )}
    </AppShell>
  );
}
