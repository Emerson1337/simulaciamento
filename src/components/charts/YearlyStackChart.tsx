"use client";

import { useState } from "react";
import type { AmortizationYear } from "@/lib/finance";
import { compact, money } from "@/lib/format";
import { axisTicks, round } from "./geometry";

const WIDTH = 780;
const HEIGHT = 250;
const PADDING = { left: 54, right: 10, top: 14, bottom: 26 };

function yearLabelInterval(total: number): number {
  if (total > 24) return 5;
  if (total > 12) return 2;
  return 1;
}

interface Segment {
  key: string;
  label: string;
  color: string;
  pick: (year: AmortizationYear) => number;
}

/** Ordem fixa da pilha: a sequência de cores é o que garante separação em daltonismo. */
const SEGMENTS: Segment[] = [
  {
    key: "amortized",
    label: "Amortização",
    color: "var(--series-1)",
    pick: (year) => year.amortized,
  },
  { key: "interest", label: "Juros", color: "var(--series-2)", pick: (year) => year.interest },
  {
    key: "fees",
    label: "Seguros e tarifas",
    color: "var(--series-3)",
    pick: (year) => Math.max(year.paid - year.interest - year.amortized - year.extra, 0),
  },
  { key: "extra", label: "Aportes extras", color: "var(--series-4)", pick: (year) => year.extra },
];

/**
 * Para onde vai o dinheiro em cada ano do contrato.
 *
 * A barra inteira é o que saiu do bolso naquele ano; os pedaços mostram quanto
 * virou patrimônio e quanto virou juro. No começo de um financiamento longo a
 * barra é quase toda juro — é a leitura mais útil do gráfico.
 */
export default function YearlyStackChart({ years }: { years: AmortizationYear[] }) {
  const [active, setActive] = useState<number | null>(null);
  if (years.length === 0) return null;

  const innerWidth = WIDTH - PADDING.left - PADDING.right;
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const maxPaid = Math.max(...years.map((year) => year.paid), 1);
  const ticks = axisTicks(maxPaid);
  const axisTop = ticks[ticks.length - 1];

  const slot = innerWidth / years.length;
  const barWidth = round(Math.max(Math.min(slot - 4, 46), 2));
  const toY = (value: number) => round(PADDING.top + (1 - value / axisTop) * innerHeight, 2);
  const centerX = (index: number) => round(PADDING.left + slot * (index + 0.5));

  const labelEvery = yearLabelInterval(years.length);
  const activeYear = active === null ? null : years[active];

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Composição do que é pago em cada ano do contrato"
      >
        {ticks.map((value) => (
          <g key={value}>
            <line
              x1={PADDING.left}
              y1={toY(value)}
              x2={WIDTH - PADDING.right}
              y2={toY(value)}
              stroke="var(--line)"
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

        {years.map((year, index) => {
          let stackTop = 0;
          return (
            <g
              key={year.year}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              opacity={active === null || active === index ? 1 : 0.55}
            >
              <rect
                x={centerX(index) - slot / 2}
                y={PADDING.top}
                width={slot}
                height={innerHeight}
                fill="transparent"
              />
              {SEGMENTS.map((segment) => {
                const value = segment.pick(year);
                if (value <= 0) return null;
                const top = stackTop + value;
                const rect = {
                  y: round(toY(top)),
                  height: round(Math.max(toY(stackTop) - toY(top) - 2, 1)),
                };
                stackTop = top;
                return (
                  <rect
                    key={segment.key}
                    x={round(centerX(index) - barWidth / 2)}
                    y={rect.y}
                    width={barWidth}
                    height={rect.height}
                    rx={2}
                    fill={segment.color}
                  />
                );
              })}
            </g>
          );
        })}

        {years.map((year, index) =>
          index % labelEvery === 0 ? (
            <text
              key={year.year}
              x={centerX(index)}
              y={HEIGHT - 8}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {year.year}
            </text>
          ) : null,
        )}
      </svg>

      {activeYear && (
        <div
          className="chart-tip"
          style={{
            left: `clamp(0px, ${(centerX(active ?? 0) / WIDTH) * 100}% - 85px, 100% - 178px)`,
          }}
        >
          <div className="t">Ano {activeYear.year}</div>
          {SEGMENTS.map((segment) => {
            const value = segment.pick(activeYear);
            if (value <= 0) return null;
            return (
              <div className="row" key={segment.key}>
                <span>{segment.label}</span>
                <b>{money(value)}</b>
              </div>
            );
          })}
          <div className="row">
            <span>Saldo no fim do ano</span>
            <b>{money(activeYear.endingBalance)}</b>
          </div>
        </div>
      )}
    </div>
  );
}

/** Só as faixas que aparecem nos dados: legenda de item vazio é ruído. */
export function stackLegendFor(years: AmortizationYear[]): { label: string; color: string }[] {
  return SEGMENTS.filter((segment) => years.some((year) => segment.pick(year) > 0)).map(
    ({ label, color }) => ({ label, color }),
  );
}
