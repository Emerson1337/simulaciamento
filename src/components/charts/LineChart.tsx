"use client";

import { useRef, useState } from "react";
import { compact } from "@/lib/format";
import { axisTicks, clamp, monthTickStep, round, type Padding } from "./geometry";

const WIDTH = 780;
const PADDING: Padding = { left: 54, right: 14, top: 16, bottom: 30 };

export interface LineSeries {
  label: string;
  color: string;
  dashed?: boolean;
  /** Valor por mês: a posição no array é o mês. */
  points: number[];
}

export interface LineAnnotation {
  month: number;
  value: number;
  text: string;
  color: string;
  align?: "start" | "end";
}

/**
 * Séries ao longo do tempo, em SVG puro.
 *
 * Sem biblioteca de gráfico: são polilinhas, eixos e uma camada de hover, e
 * evitar uma dependência de ~50 kB mantém o Core Web Vitals da página inteiro.
 * O eixo é único de propósito — duas escalas no mesmo gráfico mentem.
 */
export default function LineChart({
  series,
  height = 300,
  area = true,
  annotations = [],
  ariaLabel,
  formatValue,
  tooltipTitle = (month) => `Mês ${month}`,
}: {
  series: LineSeries[];
  height?: number;
  area?: boolean;
  annotations?: LineAnnotation[];
  ariaLabel: string;
  formatValue: (value: number) => string;
  tooltipTitle?: (month: number) => string;
}) {
  const [hoverMonth, setHoverMonth] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const innerWidth = WIDTH - PADDING.left - PADDING.right;
  const innerHeight = height - PADDING.top - PADDING.bottom;

  const maxMonth = Math.max(...series.map((line) => line.points.length - 1), 12);
  const maxValue = Math.max(...series.flatMap((line) => line.points), 1);
  const ticks = axisTicks(maxValue);
  const axisTop = ticks[ticks.length - 1];

  const toX = (month: number) => round(PADDING.left + (month / maxMonth) * innerWidth, 2);
  const toY = (value: number) => round(PADDING.top + (1 - value / axisTop) * innerHeight, 2);

  const path = (points: number[]) =>
    points
      .map((value, month) => `${month ? "L" : "M"}${toX(month).toFixed(1)},${toY(value).toFixed(1)}`)
      .join("");

  const step = monthTickStep(maxMonth);
  const monthTicks: number[] = [];
  for (let month = 0; month <= maxMonth; month += step) monthTicks.push(month);

  const track = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const bounds = svg.getBoundingClientRect();
    const localX = ((clientX - bounds.left) / bounds.width) * WIDTH;
    const ratio = clamp((localX - PADDING.left) / innerWidth, 0, 1);
    setHoverMonth(Math.round(ratio * maxMonth));
  };

  const valueAt = (line: LineSeries, month: number) =>
    line.points[Math.min(month, line.points.length - 1)];

  return (
    <div className="chart-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={ariaLabel}
        onMouseMove={(event) => track(event.clientX)}
        onMouseLeave={() => setHoverMonth(null)}
        onTouchStart={(event) => track(event.touches[0].clientX)}
        onTouchMove={(event) => track(event.touches[0].clientX)}
      >
        {ticks.map((value) => (
          <g key={value}>
            <line
              x1={PADDING.left}
              y1={toY(value)}
              x2={WIDTH - PADDING.right}
              y2={toY(value)}
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text
              x={PADDING.left - 9}
              y={toY(value) + 4}
              textAnchor="end"
              fontSize={10.5}
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {compact(value)}
            </text>
          </g>
        ))}

        {monthTicks.map((month) => (
          <text
            key={month}
            x={toX(month)}
            y={height - 9}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {Math.round(month / 12)}a
          </text>
        ))}

        {area && series.length > 0 && (
          <path
            d={`${path(series[0].points)}L${toX(series[0].points.length - 1).toFixed(1)},${toY(0)}L${toX(0)},${toY(0)}Z`}
            fill={series[0].color}
            opacity={0.09}
          />
        )}

        {series
          .slice()
          .reverse()
          .map((line) => (
            <path
              key={line.label}
              d={path(line.points)}
              fill="none"
              stroke={line.color}
              strokeWidth={line.dashed ? 2 : 2.5}
              strokeDasharray={line.dashed ? "6 5" : undefined}
              strokeLinecap="round"
            />
          ))}

        {annotations.map((note) => (
          <g key={note.text}>
            <circle
              cx={toX(note.month)}
              cy={toY(note.value)}
              r={4.5}
              fill={note.color}
              stroke="var(--surface)"
              strokeWidth={2}
            />
            <text
              x={note.align === "end" ? toX(note.month) - 8 : toX(note.month) + 8}
              y={toY(note.value) - 13}
              fontSize={11}
              fontWeight={600}
              fill={note.color}
              stroke="var(--surface)"
              strokeWidth={3.5}
              paintOrder="stroke"
              fontFamily="var(--font-body)"
              textAnchor={note.align === "end" ? "end" : "start"}
            >
              {note.text}
            </text>
          </g>
        ))}

        {hoverMonth !== null && (
          <g>
            <line
              x1={toX(hoverMonth)}
              y1={PADDING.top}
              x2={toX(hoverMonth)}
              y2={PADDING.top + innerHeight}
              stroke="var(--line-strong)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {series.map((line) => (
              <circle
                key={line.label}
                cx={toX(hoverMonth)}
                cy={toY(valueAt(line, hoverMonth))}
                r={4.5}
                fill={line.color}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            ))}
          </g>
        )}
      </svg>

      {hoverMonth !== null && (
        <div
          className="chart-tip"
          style={{ left: `clamp(0px, ${(toX(hoverMonth) / WIDTH) * 100}% - 80px, 100% - 175px)` }}
        >
          <div className="t">{tooltipTitle(hoverMonth)}</div>
          {series.map((line) => (
            <div className="row" key={line.label}>
              <span>{line.label}</span>
              <b>{formatValue(valueAt(line, hoverMonth))}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
