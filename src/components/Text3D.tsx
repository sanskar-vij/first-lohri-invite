import type { CSSProperties } from "react";

export type LinePart = {
  text: string;
  sup?: boolean;
};

export type Line3D = {
  text: string;
  /** optional mixed-baseline segments (e.g. "1" + sup "st" + " LOHRI") */
  parts?: LinePart[];
  /** optional rendered width in viewBox units; omit to use natural condensed width */
  len?: number;
  size: number;
  /** baseline y */
  y: number;
};

function renderLineContent(line: Line3D) {
  if (!line.parts) return line.text;
  return line.parts.map((p, idx) =>
    p.sup ? (
      <tspan key={idx} fontSize={line.size * 0.54} baselineShift="super">
        {p.text}
      </tspan>
    ) : (
      <tspan key={idx}>{p.text}</tspan>
    ),
  );
}

/**
 * Chunky extruded golden lettering drawn in SVG, with optional animated shimmer sweep.
 * viewBox width 100 = 100cqw.
 */
export function Text3D({
  id,
  lines,
  h,
  depth = 2.4,
  shimmer = true,
  className,
  style,
}: {
  id: string;
  lines: Line3D[];
  h: number;
  depth?: number;
  shimmer?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const stepSize = 0.28;
  const steps = Math.max(1, Math.round(depth / stepSize));

  return (
    <svg
      viewBox={`0 0 100 ${h}`}
      className={className}
      style={{ display: "block", width: "100%", overflow: "visible", ...style }}
      role="img"
      aria-label={lines.map((l) => l.text).join(" ")}
    >
      <defs>
        {lines.map((l, i) => (
          <linearGradient
            key={i}
            id={`${id}-g${i}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1={l.y - l.size * 0.74}
            y2={l.y + l.size * 0.05}
          >
            <stop offset="0" stopColor="#fffce6" />
            <stop offset="0.18" stopColor="#ffef82" />
            <stop offset="0.52" stopColor="#ffc524" />
            <stop offset="0.82" stopColor="#ff9810" />
            <stop offset="1" stopColor="#eb6b08" />
          </linearGradient>
        ))}
        {shimmer && (
          <linearGradient id={`${id}-shine`} x1="-0.3" y1="0" x2="0.2" y2="0.35">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.42" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fffbe0" stopOpacity="0.65" />
            <stop offset="0.58" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="-1.2 0"
              to="2.2 0"
              dur="4.8s"
              repeatCount="indefinite"
            />
          </linearGradient>
        )}
      </defs>

      {lines.map((l, li) => {
        const sw = l.size * 0.048;
        const common = {
          x: 50,
          textAnchor: "middle" as const,
          fontSize: l.size,
          ...(l.len != null && !l.parts ? { textLength: l.len, lengthAdjust: "spacingAndGlyphs" as const } : {}),
          className: "f-display",
          strokeLinejoin: "round" as const,
        };
        const content = renderLineContent(l);

        return (
          <g key={li} aria-hidden>
            {Array.from({ length: steps }, (_, i) => {
              const o = (steps - i) * stepSize;
              const col = i < steps * 0.35 ? "#632404" : "#ad4b08";
              return (
                <text key={i} {...common} y={l.y + o} fill={col} stroke={col} strokeWidth={sw}>
                  {content}
                </text>
              );
            })}
            <text {...common} y={l.y} fill="#d96a0c" stroke="#d96a0c" strokeWidth={sw}>
              {content}
            </text>
            <text {...common} y={l.y} fill={`url(#${id}-g${li})`}>
              {content}
            </text>
            {shimmer && (
              <text {...common} y={l.y} fill={`url(#${id}-shine)`} style={{ mixBlendMode: "screen" }}>
                {content}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
