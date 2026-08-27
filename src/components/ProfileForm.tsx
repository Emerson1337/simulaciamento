"use client";

import type {
  AssetKind,
  IncomeType,
  Profile,
  RateSuggestion,
  Relationship,
  ScoreBand,
  VehicleCondition,
} from "@/lib/rates";
import { NumberField, SelectField } from "./controls";
import { annualToMonthly, percent } from "@/lib/format";

/**
 * Formulário de perfil.
 *
 * Substitui qualquer dado fixo de uma pessoa específica: o usuário informa a
 * própria situação e o simulador propõe uma taxa, mostrando cada ajuste que
 * levou até ela. Nada é enviado para servidor nenhum — o cálculo roda no
 * navegador.
 */
export default function ProfileForm({
  kind,
  profile,
  onChange,
  suggestion,
  onApply,
  applied,
}: {
  kind: AssetKind;
  profile: Profile;
  onChange: (patch: Partial<Profile>) => void;
  suggestion: RateSuggestion;
  onApply: () => void;
  applied: boolean;
}) {
  const isCar = kind === "CARRO";

  return (
    <fieldset className="card">
      <legend>Seu perfil</legend>
      <p className="hint" style={{ marginTop: 0 }}>
        Preencha para o simulador propor uma taxa realista. Os dados ficam apenas no seu navegador.
      </p>

      <NumberField
        label="Idade"
        value={profile.age}
        onChange={(age) => onChange({ age })}
        min={18}
        max={75}
        suffix={`prazo máx. ${suggestion.maxMonths} meses`}
        hint="Os bancos exigem que o contrato termine antes dos 80 anos e 6 meses do proponente."
      />

      <NumberField
        label="Renda mensal comprovada (R$)"
        value={profile.monthlyIncome}
        onChange={(monthlyIncome) => onChange({ monthlyIncome })}
        min={0}
        step={500}
        hint="Some tudo que você consegue comprovar em documento: holerite, pró-labore, DRE, extratos."
      />

      <SelectField<IncomeType>
        label="Tipo de renda"
        value={profile.incomeType}
        onChange={(incomeType) => onChange({ incomeType })}
        options={[
          { value: "CLT", label: "CLT (carteira assinada)" },
          { value: "SERVIDOR", label: "Servidor público" },
          { value: "PJ", label: "Sócio de empresa (PJ)" },
          { value: "AUTONOMO", label: "Autônomo / liberal" },
          { value: "APOSENTADO", label: "Aposentado ou pensionista" },
        ]}
        hint={
          profile.incomeType === "PJ" || profile.incomeType === "AUTONOMO"
            ? "Renda variável exige DRE, Decore ou extratos dos últimos meses — vale organizar antes de pedir a carta de crédito."
            : undefined
        }
      />

      <SelectField<ScoreBand>
        label="Faixa de score de crédito"
        value={profile.scoreBand}
        onChange={(scoreBand) => onChange({ scoreBand })}
        options={[
          { value: "851_1000", label: "851 a 1000 — excelente" },
          { value: "701_850", label: "701 a 850 — bom" },
          { value: "501_700", label: "501 a 700 — regular" },
          { value: "ATE_500", label: "Até 500 — baixo" },
        ]}
      />

      <SelectField<Relationship>
        label="Relacionamento com o banco"
        value={profile.relationship}
        onChange={(relationship) => onChange({ relationship })}
        options={[
          { value: "NENHUM", label: "Nenhum — sou cliente novo" },
          { value: "CONTA", label: "Tenho conta corrente" },
          { value: "COMPLETO", label: "Conta-salário e produtos contratados" },
        ]}
        hint="É o desconto mais fácil de conquistar: portabilidade de salário e débito automático costumam valer meio ponto."
      />

      {isCar && (
        <SelectField<VehicleCondition>
          label="Condição do veículo"
          value={profile.vehicleCondition ?? "ZERO_KM"}
          onChange={(vehicleCondition) => onChange({ vehicleCondition })}
          options={[
            { value: "ZERO_KM", label: "0 km" },
            { value: "SEMINOVO", label: "Seminovo (até 3 anos)" },
            { value: "USADO", label: "Usado (acima de 3 anos)" },
          ]}
          hint="Carro usado vale menos como garantia — é o fator que mais mexe na taxa de veículo."
        />
      )}

      <SelectField<"SIM" | "NAO">
        label="Situação do CPF"
        value={profile.cleanRecord ? "SIM" : "NAO"}
        onChange={(v) => onChange({ cleanRecord: v === "SIM" })}
        options={[
          { value: "SIM", label: "Sem restrição (nome limpo)" },
          { value: "NAO", label: "Com restrição ativa" },
        ]}
      />

      <div
        style={{
          marginTop: 16,
          padding: "12px 14px",
          borderRadius: 8,
          background: "var(--accent-soft)",
          border: "1px solid var(--accent)",
        }}
      >
        <div style={{ fontSize: 12, color: "var(--accent-ink)", fontWeight: 600, letterSpacing: ".05em", textTransform: "uppercase" }}>
          Taxa sugerida
        </div>
        <div
          className="num"
          style={{ fontSize: 24, fontWeight: 600, color: "var(--accent-ink)", marginTop: 2 }}
        >
          {percent(suggestion.annualRatePct)} a.a.
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
          equivale a {percent(annualToMonthly(suggestion.annualRatePct))} ao mês
          {kind === "IMOVEL" ? " + TR" : ""}
        </div>
        <button
          type="button"
          onClick={onApply}
          disabled={applied}
          style={{
            marginTop: 10,
            width: "100%",
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid var(--accent)",
            background: applied ? "transparent" : "var(--accent)",
            color: applied ? "var(--accent-ink)" : "#fff",
            fontWeight: 600,
            fontSize: 13,
            cursor: applied ? "default" : "pointer",
            fontFamily: "var(--font-body)",
          }}
        >
          {applied ? "Taxa aplicada na simulação" : "Usar esta taxa na simulação"}
        </button>
      </div>

      <details style={{ marginTop: 12 }}>
        <summary style={{ fontSize: 13, cursor: "pointer", color: "var(--accent-ink)", fontWeight: 500 }}>
          Como chegamos nesse número
        </summary>
        <table style={{ marginTop: 10 }}>
          <tbody>
            <tr>
              <td>Taxa de partida do mercado</td>
              <td className="n">{percent(suggestion.baseRatePct)}</td>
            </tr>
            {suggestion.adjustments.map((adj) => (
              <tr key={adj.label}>
                <td>
                  {adj.label}
                  <br />
                  <span style={{ color: "var(--muted)", fontSize: 12 }}>{adj.reason}</span>
                </td>
                <td
                  className="n"
                  style={{ color: adj.deltaPp < 0 ? "var(--good)" : adj.deltaPp > 0 ? "var(--crit)" : "var(--muted)" }}
                >
                  {adj.deltaPp > 0 ? "+" : ""}
                  {adj.deltaPp.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} p.p.
                </td>
              </tr>
            ))}
            <tr className="total">
              <td>Taxa sugerida (limitada entre {percent(suggestion.floorPct, 1)} e {percent(suggestion.ceilingPct, 1)})</td>
              <td className="n">{percent(suggestion.annualRatePct)}</td>
            </tr>
          </tbody>
        </table>
        <p className="hint">
          Estimativa baseada em taxas públicas de mercado e nos critérios que os bancos declaram
          usar. A taxa real só sai depois da análise de crédito — use isto para negociar, não como
          promessa.
        </p>
      </details>
    </fieldset>
  );
}
