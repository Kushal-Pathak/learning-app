import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ErrorBoundary } from "..";

function Broken({ broken }: { broken: boolean }) {
  if (broken) throw new Error("render failed");

  return <p>Content</p>;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("renders its children when nothing fails", () => {
    render(
      <ErrorBoundary fallback={<p>Fallback</p>}>
        <Broken broken={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Content")).toBeTruthy();
  });

  it("contains a render error and keeps siblings working", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <div>
        <ErrorBoundary fallback={<p>Fallback</p>}>
          <Broken broken />
        </ErrorBoundary>
        <p>Sibling</p>
      </div>,
    );

    expect(screen.getByText("Fallback")).toBeTruthy();
    expect(screen.getByText("Sibling")).toBeTruthy();
  });

  it("tries again when the reset key changes", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { rerender } = render(
      <ErrorBoundary resetKey="a" fallback={<p>Fallback</p>}>
        <Broken broken />
      </ErrorBoundary>,
    );

    // Same key: stays failed even though the children would now succeed.
    rerender(
      <ErrorBoundary resetKey="a" fallback={<p>Fallback</p>}>
        <Broken broken={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Fallback")).toBeTruthy();

    rerender(
      <ErrorBoundary resetKey="b" fallback={<p>Fallback</p>}>
        <Broken broken={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText("Content")).toBeTruthy();
  });
});
