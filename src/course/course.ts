import type { ComponentType } from "react";

import type { Course, LessonLink } from "@/components/layout";

import { CodeDemo } from "@/demo/code-demo";
import { ContentDemo } from "@/demo/content-demo";
import { DataDemo } from "@/demo/data-demo";
import { PracticeDemo } from "@/demo/practice-demo";
import { TypographyDemo } from "@/demo/typography-demo";
import { VisualsDemo } from "@/demo/visuals-demo";

import { CalloutsLesson } from "./lessons/callouts";
import { DataTypesLesson } from "./lessons/datatypes";
import { FormattedLesson } from "./lessons/formatted";
import { QuizLesson } from "./lessons/quiz";
import { RevisionLesson } from "./lessons/revision";
import { StreamsLesson } from "./lessons/streams";
import { UnformattedLesson } from "./lessons/unformatted";

// The sample course: every page's metadata, in navigation order. The
// sidebar, breadcrumbs, previous / next links and the hash routes in
// App.tsx all come from these lists.

// ========================================
// Lessons
// ========================================

export type Lesson = LessonLink & {
  unit: string;
  topic: string;
  description: string;
  /** Introduction card shown at the top of the lesson. */
  heading: string;
  body: string;
  /** Example program shown after the introduction; omitted when empty. */
  code?: string;
  output?: string;
  /** The rest of the lesson. */
  Body: ComponentType;
};

export const lessons: readonly Lesson[] = [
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
    Body: DataTypesLesson,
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
    Body: StreamsLesson,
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
    Body: FormattedLesson,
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
    Body: UnformattedLesson,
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
    Body: RevisionLesson,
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
    Body: QuizLesson,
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
    Body: CalloutsLesson,
  },
];

// ========================================
// Component showcase pages
// These are demo pages for the component library, not part of the syllabus.
// ========================================

export type Showcase = LessonLink & {
  description: string;
  components: readonly string[];
  Demo: ComponentType;
};

export const showcasePages: readonly Showcase[] = [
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
  {
    id: "showcase-content",
    title: "Content from JSON",
    href: "#showcase-content",
    description:
      "Study cards and nested accordions rendered from a JSON file by the content engine, the same renderer the studio preview uses.",
    components: ["StudyCard", "StudyAccordion"],
    Demo: ContentDemo,
  },
];

// ========================================
// Navigation
// ========================================

/** Previous / next navigation runs through the lessons, then the showcase. */
export const allPages: readonly (Lesson | Showcase)[] = [...lessons, ...showcasePages];

/** The page shown for an empty hash and when the app opens on an unknown one. */
export const DEFAULT_PAGE_ID = "formatted";

export const OVERVIEW_PAGE_ID = "overview";

export function isPageId(id: string): boolean {
  return id === OVERVIEW_PAGE_ID || allPages.some((entry) => entry.id === id);
}

/** Neighbours of a page in navigation order. */
export function adjacentPages(id: string): { previous?: LessonLink; next?: LessonLink } {
  const index = allPages.findIndex((entry) => entry.id === id);

  return {
    previous: index > 0 ? allPages[index - 1] : undefined,
    next: allPages[index + 1],
  };
}

// ========================================
// Course structure
// ========================================

export const course: Course = {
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

/** Units that belong to the sample syllabus (everything except the showcase). */
export const syllabusUnits = course.units.filter((unit) => unit.id !== "showcase");
