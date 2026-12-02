import { describe, expect, it } from "vitest";

import {
  isPermutation,
  isSafeUrl,
  stableShuffle,
  validateIds,
} from "../authoring";
import { formatChartNumber, niceScale } from "../chart-scale";

describe("validateIds", () => {
  it("accepts unique, non-empty ids", () => {
    expect(validateIds(["a", "b", "c"])).toBeNull();
  });

  it("reports empty and duplicate ids", () => {
    expect(validateIds(["a", " "])).toMatch(/non-empty id/);
    expect(validateIds(["a", "b", "a"])).toMatch(/Duplicate.*a/);
  });
});

describe("isSafeUrl", () => {
  it("allows relative and http(s) addresses", () => {
    for (const url of ["#top", "/img/a.png", "page.html", "https://example.com"]) {
      expect(isSafeUrl(url, "link")).toBe(true);
    }

    expect(isSafeUrl("mailto:teacher@example.com", "link")).toBe(true);
    expect(isSafeUrl("data:image/svg+xml,%3Csvg/%3E", "media")).toBe(true);
    expect(isSafeUrl("blob:https://example.com/1", "media")).toBe(true);
  });

  it("blocks script and other unexpected schemes", () => {
    for (const url of [
      "javascript:alert(1)",
      " JavaScript:alert(1)",
      "java\nscript:alert(1)",
      "vbscript:x",
      "data:text/html,<script>alert(1)</script>",
      "",
    ]) {
      expect(isSafeUrl(url, "link")).toBe(false);
      expect(isSafeUrl(url, "media")).toBe(false);
    }

    expect(isSafeUrl("data:image/png;base64,AAAA", "link")).toBe(false);
    expect(isSafeUrl(undefined, "link")).toBe(false);
  });
});

describe("stableShuffle", () => {
  const ids = ["one", "two", "three", "four", "five"];

  it("returns the same order every time", () => {
    expect(stableShuffle(ids)).toEqual(stableShuffle(ids));
  });

  it("keeps every id and never returns the original order", () => {
    for (const list of [ids, ["a", "b"], ["x", "y", "z"]]) {
      const shuffled = stableShuffle(list);

      expect(isPermutation(shuffled, list)).toBe(true);
      expect(shuffled).not.toEqual(list);
    }
  });

  it("handles zero and one id", () => {
    expect(stableShuffle([])).toEqual([]);
    expect(stableShuffle(["only"])).toEqual(["only"]);
  });
});

describe("isPermutation", () => {
  it("requires the same ids exactly once", () => {
    expect(isPermutation(["b", "a"], ["a", "b"])).toBe(true);
    expect(isPermutation(["a", "a"], ["a", "b"])).toBe(false);
    expect(isPermutation(["a"], ["a", "b"])).toBe(false);
    expect(isPermutation(["a", "c"], ["a", "b"])).toBe(false);
  });
});

describe("niceScale", () => {
  it("includes zero for bar charts", () => {
    const scale = niceScale(42, 92, { includeZero: true });

    expect(scale.min).toBe(0);
    expect(scale.max).toBeGreaterThanOrEqual(92);
    expect(scale.ticks[0]).toBe(0);
  });

  it("covers negative values and places a tick on zero", () => {
    const scale = niceScale(-6, 8, { includeZero: true });

    expect(scale.min).toBeLessThanOrEqual(-6);
    expect(scale.max).toBeGreaterThanOrEqual(8);
    expect(scale.ticks).toContain(0);
  });

  it("widens a constant range", () => {
    const constant = niceScale(5, 5);

    expect(constant.min).toBeLessThan(5);
    expect(constant.max).toBeGreaterThan(5);

    const zero = niceScale(0, 0);

    expect(zero.min).toBe(0);
    expect(zero.max).toBeGreaterThan(0);

    const negative = niceScale(-4, -4, { includeZero: true });

    expect(negative.min).toBeLessThanOrEqual(-4);
    expect(negative.max).toBe(0);
  });

  it("produces evenly spaced ticks without floating-point noise", () => {
    const { ticks } = niceScale(0.1, 0.7);

    expect(ticks.every((tick) => String(tick).length <= 4)).toBe(true);

    const steps = ticks.slice(1).map((tick, i) => tick - ticks[i]);

    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(1e-9);
  });

  it("tolerates non-finite input", () => {
    const scale = niceScale(Number.NaN, Number.POSITIVE_INFINITY);

    expect(scale.ticks.every(Number.isFinite)).toBe(true);
  });
});

describe("formatChartNumber", () => {
  it("formats with at most two decimals", () => {
    expect(formatChartNumber(1234.567)).toBe("1,234.57");
    expect(formatChartNumber(-3)).toBe("-3");
  });
});
