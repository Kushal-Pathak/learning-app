// Pure scale helpers for StudyChart. Kept separate so they can be unit-tested.

export interface LinearScale {
  /** Lower bound of the axis (a tick value). */
  min: number;
  /** Upper bound of the axis (a tick value). */
  max: number;
  /** Evenly spaced, rounded tick values from min to max. */
  ticks: number[];
}

/**
 * Builds an axis with round tick values that covers [dataMin, dataMax].
 * A constant range is widened so the axis never collapses to one value.
 */
export function niceScale(
  dataMin: number,
  dataMax: number,
  options: { includeZero?: boolean; tickCount?: number } = {},
): LinearScale {
  const { includeZero = false, tickCount = 5 } = options;

  let min = Number.isFinite(dataMin) ? dataMin : 0;
  let max = Number.isFinite(dataMax) ? dataMax : 0;

  if (min > max) [min, max] = [max, min];

  if (includeZero) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }

  if (min === max) {
    if (min === 0) {
      max = 1;
    } else if (includeZero) {
      // Unreachable in practice (zero is already included), kept for safety.
      max = min + 1;
    } else {
      const pad = Math.abs(min) / 2;

      min -= pad;
      max += pad;
    }
  }

  const rawStep = (max - min) / Math.max(1, tickCount);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;

  const step =
    (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) *
    magnitude;

  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);

  const ticks: number[] = [];

  for (let i = first; i <= last; i++) {
    // Remove floating-point noise such as 0.30000000000000004.
    ticks.push(Number((i * step).toPrecision(12)));
  }

  return { min: ticks[0], max: ticks[ticks.length - 1], ticks };
}

const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

/** Formats a value for axis ticks, labels and the data table. */
export function formatChartNumber(value: number): string {
  return numberFormat.format(value);
}
