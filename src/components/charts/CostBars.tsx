import { Fragment } from "react";

export interface CostRow {
  label: string;
  value: number;
  note?: string;
  emphasis?: boolean;
}

const widthPct = (value: number, max: number): string =>
  `${Math.round((value / max) * 1000) / 10}%`;

/**
 * Comparação de magnitude entre itens de custo.
 *
 * Uma cor só: o trabalho aqui é comparar tamanhos, não distinguir identidades —
 * cor por categoria seria decoração. Todo valor é rotulado, então a barra é
 * ilustração e o número é o dado.
 *
 * Rótulo, trilha e valor são células de uma única grade, não de uma grade por
 * linha: só assim as colunas têm a mesma largura em todas as linhas e as barras
 * começam e terminam no mesmo lugar, independente do tamanho de cada texto.
 */
export default function CostBars({
  rows,
  formatValue,
  totalLabel,
  totalNote,
}: {
  rows: CostRow[];
  formatValue: (value: number) => string;
  totalLabel?: string;
  /** Recebe a soma das linhas — usado para mostrar o mesmo total em outra unidade. */
  totalNote?: (total: number) => string;
}) {
  const visible = rows.filter((row) => row.value > 0);
  const max = Math.max(...visible.map((row) => row.value), 1);
  const total = visible.reduce((sum, row) => sum + row.value, 0);

  return (
    <div className="cost-bars">
      {visible.map((row) => (
        <Fragment key={row.label}>
          <div className="bar-label">
            {row.label}
            {row.note ? <span>{row.note}</span> : null}
          </div>
          <div className="bar-track">
            <div
              className={row.emphasis ? "bar-fill lead" : "bar-fill"}
              style={{ width: widthPct(row.value, max) }}
            />
          </div>
          <div className="bar-value num">{formatValue(row.value)}</div>
        </Fragment>
      ))}

      {totalLabel && (
        <>
          <div className="bar-separator" />
          <div className="bar-label is-total">
            {totalLabel}
            {totalNote ? <span>{totalNote(total)}</span> : null}
          </div>
          <div className="bar-value num is-total">{formatValue(total)}</div>
        </>
      )}
    </div>
  );
}
