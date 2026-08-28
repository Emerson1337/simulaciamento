"use client";

import type { AssetKind, RateSuggestion } from "@/lib/rates";
import { annualToMonthly, percent } from "@/lib/format";

/**
 * Taxa sugerida a partir do perfil, com o caminho até o número.
 *
 * O botão existe porque a taxa proposta e a taxa usada no cálculo são coisas
 * diferentes: o visitante decide quando adotar a sugestão.
 */
export default function RateCard({
  kind,
  suggestion,
  applied,
  onApply,
}: {
  kind: AssetKind;
  suggestion: RateSuggestion;
  applied: boolean;
  onApply: () => void;
}) {
  return (
    <div className="rate-card">
      <div className="k">Taxa sugerida para o seu perfil</div>
      <div className="v">{percent(suggestion.annualRatePct)} a.a.</div>
      <div className="d">
        equivale a {percent(annualToMonthly(suggestion.annualRatePct))} ao mês
        {kind === "IMOVEL" ? " + TR" : ""} · prazo máximo {suggestion.maxMonths} meses
      </div>

      <button
        type="button"
        className="btn primary block small"
        style={{ marginTop: 11 }}
        onClick={onApply}
        disabled={applied}
      >
        {applied ? "Taxa aplicada na simulação" : "Usar esta taxa na simulação"}
      </button>

      <details>
        <summary>Como chegamos nesse número</summary>
        <div className="scroll-x">
          <table style={{ marginTop: 10 }}>
            <tbody>
              <tr>
                <td>Taxa de partida do mercado</td>
                <td className="n">{percent(suggestion.baseRatePct)}</td>
              </tr>
              {suggestion.adjustments.map((adjustment) => (
                <tr key={adjustment.label}>
                  <td>
                    {adjustment.label}
                    <br />
                    <span style={{ color: "var(--muted)", fontSize: 12 }}>{adjustment.reason}</span>
                  </td>
                  <td className="n" style={{ color: deltaColor(adjustment.deltaPp) }}>
                    {adjustment.deltaPp > 0 ? "+" : ""}
                    {adjustment.deltaPp.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} p.p.
                  </td>
                </tr>
              ))}
              <tr className="total">
                <td>
                  Taxa sugerida (limitada entre {percent(suggestion.floorPct, 1)} e{" "}
                  {percent(suggestion.ceilingPct, 1)})
                </td>
                <td className="n">{percent(suggestion.annualRatePct)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="hint">
          Estimativa baseada em taxas públicas de mercado e nos critérios que os bancos declaram
          usar. A taxa real só sai depois da análise de crédito — use isto para negociar, não como
          promessa.
        </p>
      </details>
    </div>
  );
}

function deltaColor(deltaPp: number): string {
  if (deltaPp < 0) return "var(--good)";
  if (deltaPp > 0) return "var(--crit)";
  return "var(--muted)";
}
