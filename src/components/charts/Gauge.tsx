import { round } from "./geometry";

const WIDTH = 230;
const HEIGHT = 132;
const CENTER = { x: WIDTH / 2, y: 100 };
const RADIUS = 92;
const THICKNESS = 13;

const polar = (fraction: number, radius: number) => {
  const angle = Math.PI * (1 - fraction);
  return {
    x: round(CENTER.x + Math.cos(angle) * radius, 2),
    y: round(CENTER.y - Math.sin(angle) * radius, 2),
  };
};

/** O medidor cobre 180°, então o arco nunca é o "grande": large-arc-flag é sempre 0. */
const arc = (from: number, to: number, radius: number): string => {
  const start = polar(from, radius);
  const end = polar(to, radius);
  return `M${start.x},${start.y} A${radius},${radius} 0 0 1 ${end.x},${end.y}`;
};

export interface GaugeZone {
  /** Limite superior da faixa, na mesma unidade do valor. */
  upTo: number;
  color: string;
}

/**
 * Medidor de comprometimento de renda.
 *
 * As faixas são status (confortável, limite, acima do teto), não categorias: por
 * isso usam as cores de estado, vêm com o rótulo escrito ao lado e marcam onde
 * cada limite fica.
 */
export default function Gauge({
  value,
  scaleMax,
  zones,
  caption,
  statusLabel,
  statusClass,
}: {
  value: number;
  scaleMax: number;
  zones: GaugeZone[];
  caption: string;
  statusLabel: string;
  statusClass: string;
}) {
  const fraction = Math.min(Math.max(value / scaleMax, 0), 1);
  const trackRadius = RADIUS - THICKNESS / 2;
  const activeZone = zones.find((zone) => value <= zone.upTo) ?? zones[zones.length - 1];
  const marks = zones.slice(0, -1).map((zone) => zone.upTo);

  return (
    <div className="gauge">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${caption} Valor atual: ${value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}% — ${statusLabel}.`}
      >
        <path
          d={arc(0, 1, trackRadius)}
          stroke="var(--surface-3)"
          strokeWidth={THICKNESS}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={arc(0, Math.max(fraction, 0.004), trackRadius)}
          stroke={activeZone.color}
          strokeWidth={THICKNESS}
          fill="none"
          strokeLinecap="round"
          style={{ transition: "stroke 0.25s var(--ease)" }}
        />

        {marks.map((mark) => {
          const at = mark / scaleMax;
          const inner = polar(at, trackRadius - THICKNESS / 2 - 1);
          const outer = polar(at, trackRadius + THICKNESS / 2 + 1);
          return (
            <line
              key={mark}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--surface)"
              strokeWidth={2.5}
            />
          );
        })}

        <text
          x={CENTER.x}
          y={CENTER.y - 6}
          textAnchor="middle"
          fontSize={30}
          fontWeight={600}
          fill="var(--ink)"
          fontFamily="var(--font-mono)"
        >
          {value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%
        </text>
        <text
          x={CENTER.x}
          y={CENTER.y + 13}
          textAnchor="middle"
          fontSize={10}
          fill="var(--muted)"
          fontFamily="var(--font-body)"
        >
          da renda
        </text>
      </svg>
      <div className="gauge-caption">
        <span className={`pill ${statusClass}`}>{statusLabel}</span>
        <p className="hint">{caption}</p>
      </div>
    </div>
  );
}
