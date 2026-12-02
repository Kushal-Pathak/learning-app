import { useId, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { formatChartNumber, niceScale } from "./chart-scale";
import { useElementWidth } from "./hooks";
import { AuthoringError } from "./shared-parts";
import { StudyAccordion } from "./study-accordion";
import { StudyTable } from "./study-table";

// ========================================
// Types
// ========================================

export interface StudyChartSeries {
  name?: string;
  /** One value per label. Use null for a missing value. */
  values: readonly (number | null | undefined)[];
}

export interface StudyChartPoint {
  x: number;
  y: number;
}

export interface StudyScatterSeries {
  name?: string;
  points: readonly StudyChartPoint[];
}

interface StudyChartSharedProps {
  /** Short accessible name, for example "Marks by subject". */
  ariaLabel: string;
  caption?: ReactNode;
  xLabel?: string;
  yLabel?: string;
  /** Unit of the plotted values, for example "marks" or "%". */
  unit?: string;
  /** How the accessible data table is offered. */
  dataTable?: "collapsed" | "expanded" | "hidden";
  className?: string;
}

export interface StudyBarChartProps extends StudyChartSharedProps {
  type: "bar";
  labels: readonly string[];
  series: readonly StudyChartSeries[];
}

export interface StudyLineChartProps extends StudyChartSharedProps {
  type: "line";
  labels: readonly string[];
  series: readonly StudyChartSeries[];
}

export interface StudyScatterChartProps extends StudyChartSharedProps {
  type: "scatter";
  series: readonly StudyScatterSeries[];
}

export type StudyChartProps =
  | StudyBarChartProps
  | StudyLineChartProps
  | StudyScatterChartProps;

// ========================================
// Helpers
// ========================================

// Series identity never relies on colour alone: every series also has its own
// marker shape (lines, points) or hatch (bars), repeated in the legend.
const MARKER_SHAPES = ["circle", "square", "triangle", "diamond"] as const;

const MAX_SERIES = { bar: 4, line: 4, scatter: 3 } as const;

const seriesColor = (index: number) => `var(--study-chart-${index + 1})`;

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function withUnit(value: number, unit?: string): string {
  const text = formatChartNumber(value);

  if (!unit) return text;

  return unit === "%" ? `${text}%` : `${text} ${unit}`;
}

function truncate(label: string, max = 16): string {
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

function Marker({
  shape,
  x,
  y,
  color,
  size = 4.5,
}: {
  shape: (typeof MARKER_SHAPES)[number];
  x: number;
  y: number;
  color: string;
  size?: number;
}) {
  // The surface-coloured ring keeps overlapping marks readable.
  const style = { fill: color, stroke: "var(--study-surface)", strokeWidth: 2 };

  switch (shape) {
    case "square":
      return (
        <rect
          x={x - size}
          y={y - size}
          width={size * 2}
          height={size * 2}
          style={style}
        />
      );
    case "triangle": {
      const s = size * 1.25;

      return (
        <path
          d={`M${x},${y - s} L${x + s},${y + s * 0.8} L${x - s},${y + s * 0.8} Z`}
          style={style}
        />
      );
    }
    case "diamond": {
      const s = size * 1.3;

      return (
        <path
          d={`M${x},${y - s} L${x + s},${y} L${x},${y + s} L${x - s},${y} Z`}
          style={style}
        />
      );
    }
    default:
      return <circle cx={x} cy={y} r={size} style={style} />;
  }
}

/** Bar with a rounded data end and a square end at the baseline. */
function barPath(x: number, y0: number, y1: number, width: number): string {
  const height = Math.abs(y1 - y0);
  const r = Math.min(4, width / 2, height);
  const dir = y1 < y0 ? -1 : 1;

  return [
    `M${x},${y0}`,
    `L${x},${y1 - dir * r}`,
    `Q${x},${y1} ${x + r},${y1}`,
    `L${x + width - r},${y1}`,
    `Q${x + width},${y1} ${x + width},${y1 - dir * r}`,
    `L${x + width},${y0}`,
    "Z",
  ].join(" ");
}

type Hover = { index: number; series?: number };

// ========================================
// Component
// ========================================

/** Simple bar, line or scatter chart with an accessible data table. */
export function StudyChart(props: StudyChartProps) {
  const {
    type,
    ariaLabel,
    caption,
    xLabel,
    yLabel,
    unit,
    dataTable = "collapsed",
    className,
  } = props;

  const [plotRef, width] = useElementWidth<HTMLDivElement>(640);

  const [hover, setHover] = useState<Hover | null>(null);

  // useId may contain characters that are awkward inside url(#...).
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const series = props.series;
  const seriesNames = series.map(
    (item, index) => item.name?.trim() || `Series ${index + 1}`,
  );

  if (series.length > MAX_SERIES[type]) {
    return (
      <AuthoringError
        component="StudyChart"
        message={`A ${type} chart supports at most ${MAX_SERIES[type]} series; split the data into separate charts.`}
      />
    );
  }

  // ----- Collect finite values -----

  const labels = type === "scatter" ? [] : props.labels.map(String);

  const yValues: number[] = [];
  const xValues: number[] = [];
  let missing = 0;

  if (type === "scatter") {
    for (const item of props.series) {
      for (const point of item.points) {
        if (isNumber(point?.x) && isNumber(point?.y)) {
          xValues.push(point.x);
          yValues.push(point.y);
        } else {
          missing++;
        }
      }
    }
  } else {
    for (const item of props.series) {
      labels.forEach((_, index) => {
        const value = item.values[index];

        if (isNumber(value)) yValues.push(value);
        else missing++;
      });
    }
  }

  const figureClass = cn("study-chart", className);

  const footer = caption ? (
    <figcaption className="study-chart-caption">{caption}</figcaption>
  ) : null;

  if (yValues.length === 0) {
    return (
      <figure className={figureClass}>
        <div className="study-chart-frame">
          <div ref={plotRef} className="study-chart-empty">
            No data to display.
          </div>
        </div>

        {footer}
      </figure>
    );
  }

  // ----- Scales and layout -----

  const height = Math.round(Math.min(340, Math.max(220, width * 0.56)));

  const yScale = niceScale(Math.min(...yValues), Math.max(...yValues), {
    includeZero: type === "bar",
    tickCount: Math.min(6, Math.max(2, Math.floor(height / 60))),
  });

  const yTickText = yScale.ticks.map(formatChartNumber);
  const yTitle = [yLabel, unit && `(${unit})`].filter(Boolean).join(" ");

  const margin = {
    top: 18,
    right: 16,
    left: Math.max(...yTickText.map((text) => text.length)) * 6.6 + 14 +
      (yTitle ? 18 : 0),
    bottom: 26 + (xLabel ? 20 : 0),
  };

  let plotWidth = Math.max(40, width - margin.left - margin.right);

  // Category labels are slanted when they would collide.
  const band = type === "scatter" ? 0 : plotWidth / Math.max(1, labels.length);
  const shownLabels = labels.map((label) => truncate(label));
  const longest = Math.max(0, ...shownLabels.map((label) => label.length));
  const slanted = type !== "scatter" && longest * 6.2 > band - 6;
  const labelEvery = slanted ? Math.max(1, Math.ceil(16 / band)) : 1;

  if (slanted) margin.bottom += Math.min(60, longest * 3.8 + 6);

  plotWidth = Math.max(40, width - margin.left - margin.right);

  const plotHeight = height - margin.top - margin.bottom;

  const yPos = (value: number) =>
    margin.top +
    plotHeight -
    ((value - yScale.min) / (yScale.max - yScale.min)) * plotHeight;

  const xScale =
    type === "scatter"
      ? niceScale(Math.min(...xValues), Math.max(...xValues), {
          tickCount: Math.min(8, Math.max(2, Math.floor(plotWidth / 90))),
        })
      : null;

  const xPos = (value: number) =>
    xScale
      ? margin.left +
        ((value - xScale.min) / (xScale.max - xScale.min)) * plotWidth
      : margin.left;

  const bandCenter = (index: number) => margin.left + band * (index + 0.5);

  const baselineValue =
    yScale.min <= 0 && yScale.max >= 0 ? 0 : yScale.min;
  const baselineY = yPos(baselineValue);

  // ----- Text alternative -----

  const typeName = { bar: "Bar", line: "Line", scatter: "Scatter" }[type];

  const summary = [
    `${typeName} chart.`,
    type === "scatter"
      ? `${yValues.length} point${yValues.length === 1 ? "" : "s"} in ${series.length} series.`
      : `${labels.length} ${labels.length === 1 ? "category" : "categories"} and ${series.length} series.`,
    `Values range from ${withUnit(Math.min(...yValues), unit)} to ${withUnit(Math.max(...yValues), unit)}.`,
    missing > 0
      ? `${missing} value${missing === 1 ? " is" : "s are"} missing or not a number.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  // ----- Marks -----

  const marks: ReactNode[] = [];

  if (type === "bar") {
    const count = series.length;
    const barWidth = Math.max(
      2,
      Math.min(24, (band * 0.72 - 2 * (count - 1)) / count),
    );
    const groupWidth = barWidth * count + 2 * (count - 1);

    props.series.forEach((item, seriesIndex) => {
      labels.forEach((_, index) => {
        const value = item.values[index];

        if (!isNumber(value)) return;

        const x =
          bandCenter(index) - groupWidth / 2 + seriesIndex * (barWidth + 2);

        marks.push(
          <path
            key={`bar-${seriesIndex}-${index}`}
            d={barPath(x, yPos(0), yPos(value), barWidth)}
            style={{
              fill:
                seriesIndex === 0
                  ? seriesColor(0)
                  : `url(#${baseId}-hatch-${seriesIndex})`,
              opacity: hover && hover.index !== index ? 0.55 : 1,
            }}
          />,
        );

        // Values are printed on the caps only when there is room for them.
        if (count === 1 && labels.length <= 8 && band >= 40) {
          marks.push(
            <text
              key={`value-${index}`}
              x={x + barWidth / 2}
              y={value >= 0 ? yPos(value) - 6 : yPos(value) + 14}
              textAnchor="middle"
              className="study-chart-value"
            >
              {formatChartNumber(value)}
            </text>,
          );
        }
      });
    });
  }

  if (type === "line") {
    props.series.forEach((item, seriesIndex) => {
      // Break the line wherever a value is missing.
      let segment: string[] = [];
      const segments: string[] = [];

      labels.forEach((_, index) => {
        const value = item.values[index];

        if (isNumber(value)) {
          segment.push(`${bandCenter(index)},${yPos(value)}`);
        } else if (segment.length > 0) {
          segments.push(segment.join(" "));
          segment = [];
        }
      });

      if (segment.length > 0) segments.push(segment.join(" "));

      segments.forEach((points, index) => {
        marks.push(
          <polyline
            key={`line-${seriesIndex}-${index}`}
            points={points}
            fill="none"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            style={{ stroke: seriesColor(seriesIndex) }}
          />,
        );
      });

      labels.forEach((_, index) => {
        const value = item.values[index];

        if (!isNumber(value)) return;

        marks.push(
          <Marker
            key={`point-${seriesIndex}-${index}`}
            shape={MARKER_SHAPES[seriesIndex]}
            x={bandCenter(index)}
            y={yPos(value)}
            color={seriesColor(seriesIndex)}
          />,
        );
      });
    });
  }

  const scatterPoints: {
    series: number;
    x: number;
    y: number;
    px: number;
    py: number;
  }[] = [];

  if (type === "scatter") {
    props.series.forEach((item, seriesIndex) => {
      item.points.forEach((point) => {
        if (!isNumber(point?.x) || !isNumber(point?.y)) return;

        scatterPoints.push({
          series: seriesIndex,
          x: point.x,
          y: point.y,
          px: xPos(point.x),
          py: yPos(point.y),
        });
      });
    });

    scatterPoints.forEach((point, index) => {
      marks.push(
        <Marker
          key={`dot-${index}`}
          shape={MARKER_SHAPES[point.series]}
          x={point.px}
          y={point.py}
          color={seriesColor(point.series)}
          size={hover?.index === index ? 6 : 4.5}
        />,
      );
    });
  }

  // ----- Hover read-out (supplementary; the data table has every value) -----

  const handlePointerMove = (event: React.PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = margin.left + (event.clientX - box.left);
    const py = margin.top + (event.clientY - box.top);

    if (type === "scatter") {
      let nearest = -1;
      let best = 28 ** 2;

      scatterPoints.forEach((point, index) => {
        const distance = (point.px - px) ** 2 + (point.py - py) ** 2;

        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });

      setHover(nearest === -1 ? null : { index: nearest });
    } else {
      const index = Math.min(
        labels.length - 1,
        Math.max(0, Math.floor((px - margin.left) / band)),
      );

      setHover({ index });
    }
  };

  let tooltip: ReactNode = null;

  if (hover) {
    const anchorX =
      type === "scatter"
        ? scatterPoints[hover.index]?.px
        : bandCenter(hover.index);

    if (anchorX !== undefined) {
      tooltip = (
        <div
          className="study-chart-tooltip"
          aria-hidden="true"
          style={{ left: Math.min(width - 84, Math.max(84, anchorX)) }}
        >
          {type === "scatter" ? (
            <>
              <div className="study-chart-tooltip-title">
                {seriesNames[scatterPoints[hover.index].series]}
              </div>

              <div>
                <strong>
                  {formatChartNumber(scatterPoints[hover.index].x)},{" "}
                  {withUnit(scatterPoints[hover.index].y, unit)}
                </strong>
              </div>
            </>
          ) : (
            <>
              <div className="study-chart-tooltip-title">
                {labels[hover.index]}
              </div>

              {props.series.map((item, seriesIndex) => {
                const value = item.values[hover.index];

                return (
                  <div key={seriesIndex} className="study-chart-tooltip-row">
                    <span
                      className="study-chart-tooltip-key"
                      style={{ background: seriesColor(seriesIndex) }}
                    />

                    <strong>
                      {isNumber(value) ? withUnit(value, unit) : "No value"}
                    </strong>

                    {series.length > 1 && (
                      <span>{seriesNames[seriesIndex]}</span>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      );
    }
  }

  // ----- Data table -----

  const tableHeaders =
    type === "scatter"
      ? [
          ...(series.length > 1 ? ["Series"] : []),
          xLabel ?? "x",
          yTitle || "y",
        ]
      : [
          xLabel ?? "Category",
          ...(series.length === 1 && !series[0].name
            ? [yTitle || "Value"]
            : seriesNames),
        ];

  const tableRows =
    type === "scatter"
      ? props.series.flatMap((item, seriesIndex) =>
          item.points.map((point) => [
            ...(series.length > 1 ? [seriesNames[seriesIndex]] : []),
            isNumber(point?.x) ? formatChartNumber(point.x) : "—",
            isNumber(point?.y) ? formatChartNumber(point.y) : "—",
          ]),
        )
      : labels.map((label, index) => [
          label,
          ...props.series.map((item) => {
            const value = item.values[index];

            return isNumber(value) ? formatChartNumber(value) : "—";
          }),
        ]);

  const table = (
    <StudyTable
      headers={tableHeaders}
      rows={tableRows}
      ariaLabel={`Data for ${ariaLabel}`}
    />
  );

  return (
    <figure className={figureClass}>
      <div className="study-chart-frame">
        {series.length > 1 && (
          <ul className="study-chart-legend" aria-label="Series">
            {seriesNames.map((name, index) => (
              <li key={index}>
                <svg width="18" height="14" aria-hidden="true">
                  {type === "bar" ? (
                    <rect
                      x="2"
                      y="1"
                      width="14"
                      height="12"
                      rx="2"
                      style={{
                        fill:
                          index === 0
                            ? seriesColor(0)
                            : `url(#${baseId}-hatch-${index})`,
                      }}
                    />
                  ) : (
                    <>
                      {type === "line" && (
                        <line
                          x1="0"
                          y1="7"
                          x2="18"
                          y2="7"
                          strokeWidth="2"
                          style={{ stroke: seriesColor(index) }}
                        />
                      )}

                      <Marker
                        shape={MARKER_SHAPES[index]}
                        x={9}
                        y={7}
                        color={seriesColor(index)}
                        size={3.5}
                      />
                    </>
                  )}
                </svg>

                {name}
              </li>
            ))}
          </ul>
        )}

        <div ref={plotRef} className="study-chart-plot">
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${ariaLabel}. ${summary}`}
            className="study-chart-svg"
          >
            <defs>
              {type === "bar" &&
                series.slice(1).map((_, offset) => {
                  const index = offset + 1;

                  return (
                    <pattern
                      key={index}
                      id={`${baseId}-hatch-${index}`}
                      patternUnits="userSpaceOnUse"
                      width={index === 3 ? 4 : 6}
                      height={index === 3 ? 4 : 6}
                      patternTransform={`rotate(${index === 2 ? 135 : 45})`}
                    >
                      <rect
                        width="6"
                        height="6"
                        style={{ fill: seriesColor(index) }}
                      />

                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="6"
                        strokeWidth="2"
                        style={{
                          stroke: "var(--study-surface)",
                          opacity: 0.45,
                        }}
                      />
                    </pattern>
                  );
                })}
            </defs>

            {/* Horizontal gridlines and y-axis ticks */}
            {yScale.ticks.map((tick, index) => (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={margin.left + plotWidth}
                  y1={yPos(tick)}
                  y2={yPos(tick)}
                  className="study-chart-grid"
                />

                <text
                  x={margin.left - 8}
                  y={yPos(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="study-chart-tick"
                >
                  {yTickText[index]}
                </text>
              </g>
            ))}

            {/* Scatter: vertical gridlines and x-axis ticks */}
            {xScale?.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={xPos(tick)}
                  x2={xPos(tick)}
                  y1={margin.top}
                  y2={margin.top + plotHeight}
                  className="study-chart-grid"
                />

                <text
                  x={xPos(tick)}
                  y={margin.top + plotHeight + 18}
                  textAnchor="middle"
                  className="study-chart-tick"
                >
                  {formatChartNumber(tick)}
                </text>
              </g>
            ))}

            {/* Category labels */}
            {type !== "scatter" &&
              shownLabels.map((label, index) =>
                index % labelEvery === 0 ? (
                  <text
                    key={index}
                    x={bandCenter(index)}
                    y={margin.top + plotHeight + 18}
                    textAnchor={slanted ? "end" : "middle"}
                    transform={
                      slanted
                        ? `rotate(-35 ${bandCenter(index)} ${margin.top + plotHeight + 12})`
                        : undefined
                    }
                    className="study-chart-tick"
                  >
                    {label}
                  </text>
                ) : null,
              )}

            {/* Baseline */}
            <line
              x1={margin.left}
              x2={margin.left + plotWidth}
              y1={baselineY}
              y2={baselineY}
              className="study-chart-axis"
            />

            {/* Hover guide for line charts */}
            {type === "line" && hover && (
              <line
                x1={bandCenter(hover.index)}
                x2={bandCenter(hover.index)}
                y1={margin.top}
                y2={margin.top + plotHeight}
                className="study-chart-axis"
              />
            )}

            {marks}

            {/* Axis titles */}
            {yTitle && (
              <text
                x={12}
                y={margin.top + plotHeight / 2}
                textAnchor="middle"
                transform={`rotate(-90 12 ${margin.top + plotHeight / 2})`}
                className="study-chart-axis-title"
              >
                {yTitle}
              </text>
            )}

            {xLabel && (
              <text
                x={margin.left + plotWidth / 2}
                y={height - 6}
                textAnchor="middle"
                className="study-chart-axis-title"
              >
                {xLabel}
              </text>
            )}

            {/* Pointer layer */}
            <rect
              x={margin.left}
              y={margin.top}
              width={plotWidth}
              height={plotHeight}
              fill="transparent"
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>

          {tooltip}
        </div>
      </div>

      {footer}

      {dataTable === "expanded" && table}

      {dataTable === "collapsed" && (
        <StudyAccordion
          question="Data table"
          showLabel="Show data"
          hideLabel="Hide data"
          showAnswerLabel={false}
        >
          {table}
        </StudyAccordion>
      )}
    </figure>
  );
}
