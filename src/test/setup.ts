import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest runs without global test APIs here, so Testing Library's automatic
// cleanup is registered explicitly.
afterEach(() => {
  cleanup();
});

// jsdom does not implement these browser APIs.

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverStub;

window.matchMedia ??= (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent: () => false,
});
