// Locally authored diagrams used by the showcase pages. They use the study
// colour tokens, so they follow the light and dark themes.

const boxStyle = {
  fill: "var(--study-canvas)",
  stroke: "var(--study-muted)",
  strokeWidth: 1.5,
};

const titleStyle = {
  fill: "var(--study-heading)",
  fontSize: 15,
  fontWeight: 600,
};

const noteStyle = { fill: "var(--study-description)", fontSize: 12 };

const arrowStyle = {
  fill: "var(--study-muted)",
  stroke: "var(--study-muted)",
  strokeWidth: 1.5,
};

/** Input → Processing → Output block diagram. */
export function InputProcessOutputDiagram() {
  const boxes = [
    { x: 10, title: "Input", note: "Keyboard or file" },
    { x: 210, title: "Processing", note: "Program instructions" },
    { x: 410, title: "Output", note: "Screen or file" },
  ];

  return (
    <svg
      width="560"
      height="110"
      viewBox="0 0 560 110"
      style={{ minWidth: 460 }}
      aria-hidden="true"
    >
      {boxes.map((box) => (
        <g key={box.title}>
          <rect
            x={box.x}
            y="20"
            width="140"
            height="70"
            rx="8"
            style={boxStyle}
          />

          <text x={box.x + 70} y="52" textAnchor="middle" style={titleStyle}>
            {box.title}
          </text>

          <text x={box.x + 70} y="72" textAnchor="middle" style={noteStyle}>
            {box.note}
          </text>
        </g>
      ))}

      {[150, 350].map((x) => (
        <g key={x} style={arrowStyle}>
          <path d={`M${x + 6} 55 H${x + 44}`} fill="none" />
          <path d={`M${x + 44} 50 L${x + 54} 55 L${x + 44} 60 Z`} />
        </g>
      ))}
    </svg>
  );
}

/** One memory cell for the variable `x`, showing a statement and its effect. */
export function VariableStateDiagram({
  statement,
  value,
  previous,
}: {
  statement: string;
  value: number;
  previous?: number;
}) {
  return (
    <svg width="320" height="150" viewBox="0 0 320 150" aria-hidden="true">
      <text
        x="160"
        y="28"
        textAnchor="middle"
        style={{
          fill: "var(--study-heading)",
          fontFamily: "var(--study-mono)",
          fontSize: 15,
        }}
      >
        {statement}
      </text>

      <text x="74" y="96" textAnchor="end" style={titleStyle}>
        x
      </text>

      <rect
        x="90"
        y="56"
        width="140"
        height="64"
        rx="8"
        style={{
          fill: "var(--study-accent-bg)",
          stroke: "var(--study-accent)",
          strokeWidth: 1.5,
        }}
      />

      <text
        x="160"
        y="98"
        textAnchor="middle"
        style={{
          fill: "var(--study-heading)",
          fontFamily: "var(--study-mono)",
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        {value}
      </text>

      {previous !== undefined && (
        <text x="160" y="140" textAnchor="middle" style={noteStyle}>
          previous value: {previous}
        </text>
      )}
    </svg>
  );
}

/** Three-stage data flow with one highlighted stage. */
export function DataFlowDiagram({ active }: { active: 0 | 1 | 2 }) {
  const stages = ["Keyboard", "stdin buffer", "scanf()"];

  return (
    <svg width="420" height="90" viewBox="0 0 420 90" aria-hidden="true">
      {stages.map((stage, index) => {
        const x = 10 + index * 140;
        const isActive = index === active;

        return (
          <g key={stage}>
            <rect
              x={x}
              y="20"
              width="110"
              height="50"
              rx="8"
              style={{
                fill: isActive
                  ? "var(--study-accent-bg)"
                  : "var(--study-surface)",
                stroke: isActive
                  ? "var(--study-accent)"
                  : "var(--study-muted)",
                strokeWidth: isActive ? 2.5 : 1.5,
              }}
            />

            <text
              x={x + 55}
              y="50"
              textAnchor="middle"
              style={{
                fill: "var(--study-heading)",
                fontSize: 13,
                fontWeight: isActive ? 700 : 500,
              }}
            >
              {stage}
            </text>

            {index < 2 && (
              <g style={arrowStyle}>
                <path d={`M${x + 114} 45 H${x + 130}`} fill="none" />
                <path d={`M${x + 130} 40 L${x + 140} 45 L${x + 130} 50 Z`} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
