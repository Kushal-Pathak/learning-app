import { useEffect, useState } from "react";

import {
  AppShell,
  PageHeader,
  LessonNavigation,
  type Course,
  type Theme,
} from "@/components/layout";

import { StudyCard, CodeBlock } from "@/components/learning";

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
      "Learn to read and write characters without using format specifiers.",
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
      id: "io",
      number: "03",
      title: "Input and output",
      topics: lessons,
    },
  ],
};

function getTheme(): Theme {
  try {
    const saved = localStorage.getItem("study-theme");

    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Storage is optional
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

export default function App() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  const [page, setPage] = useState(getPage);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("study-theme", theme);
    } catch {
      // Storage is optional
    }
  }, [theme]);

  useEffect(() => {
    const update = () => {
      setPage(getPage());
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
      course={course}
      activeTopicId={lesson?.id}
      overviewActive={page === "overview"}
      theme={theme}
      onThemeChange={setTheme}
    >
      {lesson ? (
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
              {
                label: "Unit 03",
              },
              {
                label: lesson.title,
              },
            ]}
          />

          <div className="space-y-6">
            {/* Concept explanation */}
            <StudyCard title={lesson.heading} description={lesson.body} />

            {/* Complete program with output */}
            <section className="min-w-0 space-y-3">
              <h2 className="text-lg font-bold text-[color:var(--study-heading)]">
                Example program
              </h2>

              <p className="text-[15px] leading-relaxed text-[color:var(--study-description)]">
                Study the following program and observe its sample output.
              </p>

              <CodeBlock
                language="c"
                filename="main.c"
                code={lesson.code}
                output={lesson.output}
              />
            </section>

            {/* Additional component examples */}
            {lesson.id === "formatted" && (
              <>
                <StudyCard
                  title="Understanding printf()"
                  description={
                    <p>
                      The <strong>printf()</strong> function displays formatted
                      output. The <code>%d</code> format specifier is used to
                      display integer values in decimal form.
                    </p>
                  }
                />

                {/* Code without output */}
                <section className="min-w-0 space-y-3">
                  <h2 className="text-lg font-bold text-[color:var(--study-heading)]">
                    Syntax
                  </h2>

                  <CodeBlock
                    language="c"
                    code={'printf("format string", arguments);'}
                    showLineNumbers={false}
                  />
                </section>

                {/* Short code snippet with output */}
                <section className="min-w-0 space-y-3">
                  <h2 className="text-lg font-bold text-[color:var(--study-heading)]">
                    Printing multiple values
                  </h2>

                  <CodeBlock
                    language="c"
                    code={`int age = 25;
float marks = 85.5;

printf("Age: %d\\n", age);
printf("Marks: %.1f\\n", marks);`}
                    output={`Age: 25
Marks: 85.5`}
                  />
                </section>

                {/* Output explicitly disabled */}
                <section className="min-w-0 space-y-3">
                  <h2 className="text-lg font-bold text-[color:var(--study-heading)]">
                    Predict the output
                  </h2>

                  <p className="text-[15px] leading-relaxed text-[color:var(--study-description)]">
                    What will the following code display?
                  </p>

                  <CodeBlock
                    language="c"
                    code={`int x = 15;
int y = 4;

printf("%d", x % y);`}
                    output="3"
                    showOutput={false}
                  />
                </section>

                <StudyCard
                  title="Key takeaway"
                  description="Use appropriate format specifiers according to the type of data you want to display. For example, use %d for int and %f for floating-point values."
                />
              </>
            )}
          </div>

          <LessonNavigation
            previous={lessons[index - 1]}
            next={lessons[index + 1]}
          />
        </>
      ) : (
        <>
          <PageHeader
            title="Course overview"
            description="Explore the syllabus and study at your own pace."
          />

          <StudyCard
            title="Unit 03 · Input and output"
            description={
              <ul className="space-y-3">
                {lessons.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="font-medium text-[color:var(--study-accent)] hover:underline"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            }
          />
        </>
      )}
    </AppShell>
  );
}
