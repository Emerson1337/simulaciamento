"use client";

import { useMemo, useRef, useState } from "react";
import type { Installment } from "@/lib/finance";
import { compact, money } from "@/lib/format";

const W = 760;
const H = 340;
const PAD = { left: 64, right: 16, top: 18, bottom: 34 };
const IW = W - PAD.left - PAD.right;
const IH = H - PAD.top - PAD.bottom;

interface Props {
  withExtra: Installment[];
  baseline: Installment[] | null;
  /** Rótulo da série principal no tooltip. */
  label?: string;
}

/**
 * Saldo devedor ao longo do tempo.
 *
 * Duas séries quando há amortização extra: a linha cheia é o cenário com os
 * aportes, a tracejada é o contrato original. A distância entre elas é
 * exatamente o que o usuário ganha ao amortizar — por isso o gráfico existe.
 *
 * SVG puro, sem biblioteca: são duas polilinhas e alguns eixos, e evitar uma
 * dependência de ~50 kB ajuda o Core Web Vitals da página.
 */
export default function BalanceChart({ withExtra, baseline, label = "Saldo" }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const geom = useMemo(() => {
    const maxMonth = Math.max(
      withExtra[withExtra.length - 1]?.month ?? 12,
      baseline?.[baseline.length - 1]?.month ?? 0,
      12,
    );
    const maxBalance =
      Math.max(withExtra[0]?.balance ?? 0, baseline?.[0]?.balance ?? 0, 1) * 1.04;

    const x = (m: number) => PAD.left + (m / maxMonth) * IW;
    const y = (b: number) => PAD.top + (1 - b / maxBalance) * IH;
    const line = (points: Installment[]) =>
      points
        .map((p, idx) => `${idx ? "L" : "M"}${x(p.month).toFixed(1)},${y(p.balance).toFixed(1)}`)
        .join("");

    return { maxMonth, maxBalance, x, y, line };
  }, [withExtra, baseline]);

  const { maxMonth, maxBalance, x, y, line } = geom;

  // Eixo X: marca a cada 5 anos em prazos longos, a cada ano em prazos curtos.
  const xStep = maxMonth > 180 ? 60 : maxMonth > 60 ? 24 : 12;
  const xTicks: number[] = [];
  for (let m = 0; m <= maxMonth; m += xStep) xTicks.push(m);

  const yTicks = [0, 1, 2, 3, 4].map((k) => (maxBalance * k) / 4);

  const endA = withExtra[withExtra.length - 1];
  const endB = baseline?.[baseline.length - 1];

  const handleMove = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.min(Math.max((sx - PAD.left) / IW, 0), 1);
    setHover(Math.round(ratio * maxMonth));
  };

  const hoverA = hover === null ? null : withExtra[Math.min(hover, withExtra.length - 1)];
  const hoverB =
    hover === null || !baseline ? null : baseline[Math.min(hover, baseline.length - 1)];

  const areaPath = `${line(withExtra)}L${x(endA.month).toFixed(1)},${y(0)}L${x(0)},${y(0)}Z`;

  return (
    <div className="chart-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Evolução do saldo devedor ao longo de ${Math.ceil(maxMonth / 12)} anos`}
        onMouseMove={(e) => handleMove(e.clientX)}
        onMouseLeave={() => setHover(null)}
        onTouchStart={(e) => handleMove(e.touches[0].clientX)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      >
        {yTicks.map((value) => (
          <g key={value}>
            <line
              x1={PAD.left}
              y1={y(value)}
              x2={W - PAD.right}
              y2={y(value)}
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={y(value) + 4}
              textAnchor="end"
              fontSize={10.5}
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {compact(value)}
            </text>
          </g>
        ))}

        {xTicks.map((m) => (
          <text
            key={m}
            x={x(m)}
            y={H - 10}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {m / 12}a
          </text>
        ))}

        {baseline && (
          <path
            d={line(baseline)}
            fill="none"
            stroke="var(--series-b)"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        )}

        <path d={areaPath} fill="var(--series-a)" opacity={0.08} />
        <path d={line(withExtra)} fill="none" stroke="var(--series-a)" strokeWidth={2.5} />

        <circle cx={x(endA.month)} cy={y(endA.balance)} r={4} fill="var(--series-a)" />
        <text
          x={Math.min(x(endA.month) + 6, W - PAD.right - 4)}
          y={y(endA.balance) - 8}
          fontSize={11}
          fontWeight={600}
          fill="var(--series-a)"
          fontFamily="var(--font-body)"
          textAnchor={x(endA.month) > W - 150 ? "end" : "start"}
        >
          quitado em {Math.ceil(endA.month / 12)} anos
        </text>

        {endB && (
          <>
            <circle cx={x(endB.month)} cy={y(endB.balance)} r={4} fill="var(--series-b)" />
            <text
              x={x(endB.month) - 9}
              y={y(endB.balance) - 13}
              fontSize={11}
              fill="var(--series-b)"
              fontFamily="var(--font-body)"
              textAnchor="end"
            >
              sem extra: {Math.ceil(endB.month / 12)} anos
            </text>
          </>
        )}

        {hover !== null && (
          <line
            x1={x(hover)}
            y1={PAD.top}
            x2={x(hover)}
            y2={PAD.top + IH}
            stroke="var(--muted)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        )}
      </svg>

      {hover !== null && hoverA && (
        <div
          className="chart-tip"
          style={{
            left: `clamp(0px, ${(x(hover) / W) * 100}%, calc(100% - 170px))`,
          }}
        >
          <div className="t">
            Mês {hover} · ano {Math.ceil(Math.max(hover, 1) / 12)}
          </div>
          <div className="row">
            <span>{baseline ? "Com extra" : label}</span>
            <b>{money(hoverA.balance)}</b>
          </div>
          {hoverB && (
            <div className="row">
              <span>Sem extra</span>
              <b>{money(hoverB.balance)}</b>
            </div>
          )}
          {hoverA.payment > 0 && (
            <div className="row">
              <span>Parcela</span>
              <b>{money(hoverA.payment)}</b>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
