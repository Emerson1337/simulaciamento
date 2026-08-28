"use client";

import { useState } from "react";
import { round } from "./geometry";

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

const SIZE = 150;
const RADIUS = 58;
const THICKNESS = 17;
const GAP = 3;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Largura aproveitável dentro do furo, com folga para as bordas curvas. */
const HOLE_WIDTH = (RADIUS - THICKNESS / 2) * 2 * 0.82;

/**
 * Tamanho de fonte que faz o valor caber no furo da rosca.
 *
 * Medir texto exigiria o DOM, e o SVG é renderizado no servidor. Como a fonte do
 * número é monoespaçada, a largura é previsível: cada caractere ocupa ~0,64 em.
 */
const fitFontSize = (text: string, max: number): number => {
  const ideal = HOLE_WIDTH / (Math.max(text.length, 1) * 0.64);
  return Math.max(Math.min(ideal, max), 9.5);
};

/**
 * Composição de um total.
 *
 * No máximo três fatias: acima disso a rosca vira adivinhação e a mesma
 * informação fica melhor numa barra empilhada ou numa tabela. Cada fatia é
 * rotulada com valor e percentual ao lado, então a cor nunca é a única pista.
 */
export default function DonutChart({
  slices,
  centerLabel,
  formatValue,
  ariaLabel,
}: {
  slices: DonutSlice[];
  centerLabel: string;
  formatValue: (value: number) => string;
  ariaLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total <= 0) return null;

  let consumed = 0;
  const arcs = slices.map((slice) => {
    const length = (slice.value / total) * CIRCUMFERENCE;
    const arc = { slice, length: round(Math.max(length - GAP, 0.5), 2), offset: round(consumed, 2) };
    consumed += length;
    return arc;
  });

  const focused = active === null ? null : slices[active];
  const headline = focused ? formatValue(focused.value) : formatValue(total);
  const caption = focused ? focused.label : centerLabel;
  const headlineSize = fitFontSize(headline, 17);

  return (
    <div className="donut-figure">
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={ariaLabel}>
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {arcs.map((arc, index) => (
              <circle
                key={arc.slice.label}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={arc.slice.color}
                strokeWidth={active === index ? THICKNESS + 4 : THICKNESS}
                strokeDasharray={`${arc.length} ${round(CIRCUMFERENCE - arc.length, 2)}`}
                strokeDashoffset={-arc.offset}
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
                style={{ transition: "stroke-width 0.15s var(--ease)" }}
              />
            ))}
          </g>
          <text
            x={SIZE / 2}
            y={SIZE / 2 - 2}
            textAnchor="middle"
            fontSize={headlineSize}
            fontWeight={600}
            fill="var(--ink)"
            fontFamily="var(--font-mono)"
          >
            {headline}
          </text>
          <text
            x={SIZE / 2}
            y={SIZE / 2 + 15}
            textAnchor="middle"
            fontSize={10}
            fill="var(--muted)"
            fontFamily="var(--font-body)"
          >
            {caption}
          </text>
        </svg>
      </div>

      <ul className="donut-legend">
        {slices.map((slice, index) => (
          <li
            key={slice.label}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="swatch" style={{ background: slice.color }} />
            <span>{slice.label}</span>
            <span>
              <span className="value">{formatValue(slice.value)}</span>{" "}
              <span className="share">
                {((slice.value / total) * 100).toLocaleString("pt-BR", {
                  maximumFractionDigits: 0,
                })}
                %
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
