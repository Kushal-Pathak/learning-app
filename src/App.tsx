import { useEffect, useState } from "react";

import {
  AppShell,
  PageHeader,
  LessonNavigation,
  type Course,
  type Theme,
} from "@/components/layout";

import { StudyCard } from "@/components/learning";

// Sample lesson content
const lessons = [
  {
    id: "streams",
    title: "Introduction to streams",
    href: "#streams",
    description:
      "Understand how data flows between a program and input or output devices.",
    heading: "What is a stream?",
    body: "A stream is a logical sequence of data flowing between a program and a source or destination.",
    code: 'int age;\nscanf("%d", &age);',
  },
  {
    id: "formatted",
    title: "Formatted input and output",
    href: "#formatted",
    description:
      "Learn how to read and display data using format specifiers in C.",
    heading: "What is formatted I/O?",
    body: "Formatted input and output allow a program to read and display data in a specified format using functions such as scanf() and printf().",
    code: 'int age = 20;\nprintf("Age: %d", age);',
  },
  {
    id: "unformatted",
    title: "Unformatted I/O",
    href: "#unformatted",
    description:
      "Learn how to read and write characters without format specifiers.",
    heading: "Character input and output",
    body: "The getchar() function reads a character from standard input, while putchar() writes a character to standard output.",
    code: "int ch = getchar();\nputchar(ch);",
  },
];

// Sample course structure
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

// Get saved or system theme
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

// Get current lesson from URL
function getPage() {
  const id = window.location.hash.slice(1);

  return id === "overview" || lessons.some((lesson) => lesson.id === id)
    ? id
    : "formatted";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  const [page, setPage] = useState(getPage);

  // Apply and persist the selected theme
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("study-theme", theme);
    } catch {
      // Storage is optional
    }
  }, [theme]);

  // Handle lesson navigation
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

          <StudyCard title={lesson.heading} description={lesson.body} />

          <h2 className="mb-3 mt-6 text-base font-bold text-[color:var(--study-heading)]">
            Example
          </h2>

          <pre className="overflow-x-auto rounded-[7px] border border-[var(--study-border)] bg-[var(--study-canvas)] p-4 text-[13px] leading-relaxed">
            <code>{lesson.code}</code>
          </pre>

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
              <ul className="space-y-2">
                {lessons.map((item) => (
                  <li key={item.id}>
                    <a
                      className="text-[color:var(--study-accent)] underline"
                      href={item.href}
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
