import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../App";

const pageTitle = () => screen.getByRole("heading", { level: 1 }).textContent;

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    // jsdom fires hashchange asynchronously; dispatch it so the test is synchronous.
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("App routing", () => {
  it("opens the page named by the hash", () => {
    window.history.replaceState(null, "", "/#streams");
    render(<App />);

    expect(pageTitle()).toBe("Introduction to streams");
  });

  it("falls back to the default lesson for an empty or unknown hash on load", () => {
    window.history.replaceState(null, "", "/#no-such-page");
    render(<App />);

    expect(pageTitle()).toBe("Formatted input and output");
  });

  it("navigates when the hash names another page", () => {
    window.history.replaceState(null, "", "/#overview");
    render(<App />);

    goTo("#datatypes");

    expect(pageTitle()).toBe("Data types in C");
    expect(document.activeElement?.id).toBe("main-content");
  });

  it("keeps the page when the hash is an in-page anchor such as the skip link", () => {
    window.history.replaceState(null, "", "/#streams");
    render(<App />);

    goTo("#main-content");

    expect(pageTitle()).toBe("Introduction to streams");
  });

  it("shows the default lesson when the hash is cleared", () => {
    window.history.replaceState(null, "", "/#streams");
    render(<App />);

    goTo("");

    expect(pageTitle()).toBe("Formatted input and output");
  });
});
