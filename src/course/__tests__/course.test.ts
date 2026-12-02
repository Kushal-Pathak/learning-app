import { describe, expect, it } from "vitest";

import {
  adjacentPages,
  allPages,
  course,
  DEFAULT_PAGE_ID,
  isPageId,
  lessons,
  OVERVIEW_PAGE_ID,
  showcasePages,
  syllabusUnits,
} from "../course";

describe("course data", () => {
  it("gives every page a unique id and a matching hash link", () => {
    const ids = allPages.map((page) => page.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain(OVERVIEW_PAGE_ID);

    for (const page of allPages) expect(page.href).toBe(`#${page.id}`);
  });

  it("puts every lesson in exactly one syllabus unit", () => {
    const topicIds = syllabusUnits.flatMap((unit) => unit.topics.map((topic) => topic.id));

    expect([...topicIds].sort()).toEqual(lessons.map((lesson) => lesson.id).sort());
  });

  it("lists every showcase page in the showcase unit", () => {
    const unit = course.units.find((entry) => entry.id === "showcase");

    expect(unit?.topics.map((topic) => topic.id)).toEqual(showcasePages.map((page) => page.id));
  });

  it("recognises page ids and the default page", () => {
    expect(isPageId(OVERVIEW_PAGE_ID)).toBe(true);
    expect(isPageId(DEFAULT_PAGE_ID)).toBe(true);
    expect(isPageId("main-content")).toBe(false);
    expect(isPageId("")).toBe(false);
  });

  it("links pages in order: lessons, then the showcase", () => {
    const first = allPages[0];
    const last = allPages[allPages.length - 1];

    expect(adjacentPages(first.id)).toEqual({ previous: undefined, next: allPages[1] });
    expect(adjacentPages(last.id)).toEqual({ previous: allPages[allPages.length - 2], next: undefined });
    expect(adjacentPages(lessons[lessons.length - 1].id).next).toBe(showcasePages[0]);
  });
});
