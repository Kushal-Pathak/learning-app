import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StudyAnimation } from "..";

const frames = [
  { id: "one", content: "Frame one", explanation: "x is 2" },
  { id: "two", content: "Frame two", explanation: "x is 5" },
  { id: "three", content: "Frame three", explanation: "x is 10" },
];

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const click = (name: string) => fireEvent.click(button(name));
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setReducedMotion(matches: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches,
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  setReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("StudyAnimation", () => {
  it("steps manually and disables controls at the ends", () => {
    render(<StudyAnimation frames={frames} />);

    expect(screen.getByText("Frame one")).toBeTruthy();
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
    expect(button("Previous").disabled).toBe(true);
    expect(button("Restart").disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();

    click("Next");
    click("Next");

    expect(screen.getByText("Frame three")).toBeTruthy();
    expect(screen.getByText("x is 10")).toBeTruthy();
    expect(button("Next").disabled).toBe(true);

    click("Previous");
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();

    click("Restart");
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
  });

  it("never starts playing by itself", () => {
    render(<StudyAnimation frames={frames} allowPlay intervalMs={1000} />);

    advance(10_000);

    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("plays one frame per interval, pauses, and stops at the end", () => {
    render(<StudyAnimation frames={frames} allowPlay intervalMs={1000} />);

    click("Play");
    expect(button("Pause")).toBeTruthy();

    advance(999);
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();

    advance(1);
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();

    click("Pause");
    advance(5000);
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);

    click("Play");
    advance(1000);
    expect(screen.getByText("Step 3 of 3")).toBeTruthy();

    // Reached the end: playback stops and does not loop.
    expect(button("Play")).toBeTruthy();
    advance(5000);
    expect(screen.getByText("Step 3 of 3")).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);

    // Play from the end starts again from the first frame.
    click("Play");
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
  });

  it("stops playback when the learner steps manually", () => {
    render(<StudyAnimation frames={frames} allowPlay intervalMs={1000} />);

    click("Play");
    click("Next");

    expect(button("Play")).toBeTruthy();

    advance(5000);
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
  });

  it("clears its timer on unmount", () => {
    const { unmount } = render(<StudyAnimation frames={frames} allowPlay />);

    click("Play");
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("enforces a minimum interval", () => {
    render(<StudyAnimation frames={frames} allowPlay intervalMs={1} />);

    click("Play");
    advance(499);
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();

    advance(1);
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
  });

  it("stays valid when the frame list changes", () => {
    const { container, rerender } = render(
      <StudyAnimation frames={frames} initialFrame={2} />,
    );

    expect(screen.getByText("Step 3 of 3")).toBeTruthy();

    rerender(<StudyAnimation frames={frames.slice(0, 1)} initialFrame={2} />);
    expect(screen.getByText("Step 1 of 1")).toBeTruthy();
    expect(screen.getByText("Frame one")).toBeTruthy();

    rerender(<StudyAnimation frames={[]} />);
    expect(container.textContent).toBe("");
  });

  it("clamps an out-of-range initial frame and flags duplicate ids", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    const { rerender } = render(<StudyAnimation frames={frames} initialFrame={99} />);

    expect(screen.getByText("Step 3 of 3")).toBeTruthy();

    rerender(<StudyAnimation frames={[frames[0], frames[0]]} />);
    expect(screen.getByText(/Duplicate frame id: one/)).toBeTruthy();

    consoleError.mockRestore();
  });

  it("offers no automatic playback when reduced motion is requested", () => {
    setReducedMotion(true);

    render(<StudyAnimation frames={frames} allowPlay />);

    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
    expect(screen.getByText(/automatic playback is off/i)).toBeTruthy();

    click("Next");
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
  });
});
