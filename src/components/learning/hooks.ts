import { useEffect, useState, useSyncExternalStore } from "react";

// Internal hooks shared by the learning components.

/**
 * Reports whether an element's content is wider than its visible box.
 * Returns a callback ref (so the element may be swapped) and the result.
 */
export function useHasOverflow<T extends HTMLElement>(): [
  (element: T | null) => void,
  boolean,
] {
  const [element, setElement] = useState<T | null>(null);
  const [overflowing, setOverflowing] = useState<T | null>(null);

  useEffect(() => {
    if (!element) return;

    const observer = new ResizeObserver(() => {
      setOverflowing(
        element.scrollWidth > element.clientWidth + 1 ? element : null,
      );
    });

    observer.observe(element);

    for (const child of element.children) observer.observe(child);

    return () => observer.disconnect();
  }, [element]);

  return [setElement, element !== null && overflowing === element];
}

/**
 * Tracks an element's content width, starting from `fallback`.
 * Returns a callback ref (so the element may be swapped) and the width.
 */
export function useElementWidth<T extends HTMLElement>(
  fallback: number,
): [(element: T | null) => void, number] {
  const [element, setElement] = useState<T | null>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);

      if (next > 0) setWidth(next);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, [element]);

  return [setElement, width];
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

/** Follows the user's reduced-motion preference. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}
