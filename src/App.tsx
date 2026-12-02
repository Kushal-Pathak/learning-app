import { useEffect, useState } from "react";

import { AppShell, ErrorBoundary, useTheme } from "@/components/layout";
import { AuthoringError } from "@/components/learning";
import {
  course,
  DEFAULT_PAGE_ID,
  isPageId,
  lessons,
  OVERVIEW_PAGE_ID,
  showcasePages,
} from "@/course/course";
import { LessonPage } from "@/course/lesson-page";
import { OverviewPage } from "@/course/overview-page";
import { ShowcasePage } from "@/course/showcase-page";

// The app shell: theme, hash routing and choosing the page to show. Course
// data and page content live in src/course/.

function getPage() {
  const id = window.location.hash.slice(1);

  return isPageId(id) ? id : DEFAULT_PAGE_ID;
}

export default function App() {
  const [theme, setTheme] = useTheme();
  const [page, setPage] = useState(getPage);

  // Handle hash-based navigation.

  useEffect(() => {
    const update = () => {
      const id = window.location.hash.slice(1);

      // A hash that is not a page is an in-page anchor, such as the skip
      // link's #main-content or a heading id: the browser moves to it and
      // the current page stays.
      if (id !== "" && !isPageId(id)) return;

      setPage(id === "" ? DEFAULT_PAGE_ID : id);

      window.scrollTo(0, 0);

      document.getElementById("main-content")?.focus({ preventScroll: true });
    };

    window.addEventListener("hashchange", update);

    return () => {
      window.removeEventListener("hashchange", update);
    };
  }, []);

  const lesson = lessons.find((entry) => entry.id === page);

  const showcase = showcasePages.find((entry) => entry.id === page);

  return (
    <AppShell
      brand="Learn"
      course={course}
      activeTopicId={lesson?.id ?? showcase?.id}
      overviewActive={page === OVERVIEW_PAGE_ID}
      theme={theme}
      onThemeChange={setTheme}
    >
      {/* A page that fails to render shows a notice inside the shell, so the
          header and sidebar keep working; navigating away tries again. */}
      <ErrorBoundary
        resetKey={page}
        fallback={
          <AuthoringError
            component="page"
            message="Something went wrong while showing it. Other pages still work."
          />
        }
      >
        {page === OVERVIEW_PAGE_ID && <OverviewPage />}

        {showcase && <ShowcasePage showcase={showcase} />}

        {lesson && <LessonPage lesson={lesson} />}
      </ErrorBoundary>
    </AppShell>
  );
}
