"use client";

import { useState } from "react";
import type { CompoundYear } from "@/lib/compound";
import { compact, money } from "@/lib/format";
import { axisTicks, round } from "./geometry";

const WIDTH = 780;
const HEIGHT = 260;
const PADDING = { left: 56, right: 10, top: 14, bottom: 26 };

function yearLabelInterval(total: number): number {
  if (total > 24) return 5;
  if (total > 12) return 2;
  return 1;
}

/**
 * Patrimônio acumulado ano a ano, separando o que saiu do bolso do que os juros
 * renderam.
 *
 * É o gráfico que mostra o efeito composto sem retórica: a faixa de juros começa
 * como um fio e, em prazos longos, passa a ser a maior parte da barra.
 */
export default function YearlyGrowthChart({ years }: { years: CompoundYear[] }) {
  const [active, setActive] = useState<number | null>(null);
  if (years.length === 0) return null;

  const innerWidth = WIDTH - PADDING.left - PADDING.right;
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const ticks = axisTicks(Math.max(...years.map((year) => year.balance), 1));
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
        aria-label="Patrimônio acumulado ano a ano, separando aportes e juros"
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
          const investedTop = toY(year.invested);
          const interestTop = toY(year.balance);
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
              <rect
                x={round(centerX(index) - barWidth / 2)}
                y={investedTop}
                width={barWidth}
                height={round(Math.max(toY(0) - investedTop, 1))}
                rx={2}
                fill="var(--series-1)"
              />
              <rect
                x={round(centerX(index) - barWidth / 2)}
                y={interestTop}
                width={barWidth}
                height={round(Math.max(investedTop - interestTop - 2, 0))}
                rx={2}
                fill="var(--series-2)"
              />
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
          <div className="row">
            <span>Total acumulado</span>
            <b>{money(activeYear.balance)}</b>
          </div>
          <div className="row">
            <span>Investido</span>
            <b>{money(activeYear.invested)}</b>
          </div>
          <div className="row">
            <span>Juros</span>
            <b>{money(activeYear.accruedInterest)}</b>
          </div>
          <div className="row">
            <span>Juros no ano</span>
            <b>{money(activeYear.interest)}</b>
          </div>
        </div>
      )}
    </div>
  );
}

export const GROWTH_LEGEND = [
  { label: "Total investido", color: "var(--series-1)" },
  { label: "Juros acumulados", color: "var(--series-2)" },
];
