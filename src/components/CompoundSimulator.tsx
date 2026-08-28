"use client";

import {
  crossoverMonth,
  groupCompoundByYear,
  monthsFromTerm,
  simulateCompound,
  toAnnualRate,
  toMonthlyRate,
  type RateBasis,
  type TermUnit,
} from "@/lib/compound";
import { humanMonths, money, money2, percent } from "@/lib/format";
import { usePersistentState } from "@/lib/usePersistentState";
import { NumberField, Panel, Segmented, Tile } from "./controls";
import FactList from "./FactList";
import DonutChart from "./charts/DonutChart";
import LineChart from "./charts/LineChart";
import YearlyGrowthChart, { GROWTH_LEGEND } from "./charts/YearlyGrowthChart";
import { BankIcon, CoinsIcon, SparkIcon } from "./icons";

interface State {
  initial: number;
  monthlyContribution: number;
  ratePct: number;
  rateBasis: RateBasis;
  term: number;
  termUnit: TermUnit;
}

const INITIAL: State = {
  initial: 10000,
  monthlyContribution: 1000,
  ratePct: 14,
  rateBasis: "ANUAL",
  term: 10,
  termUnit: "ANOS",
};

/** Referências em % ao ano, com a Selic em 14%. */
const RATE_PRESETS = [
  { label: "Poupança", annualPct: 6.2 },
  { label: "Selic", annualPct: 14 },
  { label: "CDI", annualPct: 13.9 },
  { label: "Bolsa (histórico)", annualPct: 12 },
];

export default function CompoundSimulator() {
  const [values, patch, reset] = usePersistentState<State>("sim-juros-v1", INITIAL);

  const result = simulateCompound(values);
  const years = groupCompoundByYear(result.schedule);
  const crossover = crossoverMonth(result.schedule);

  const monthlyRatePct = toMonthlyRate(values.ratePct, values.rateBasis) * 100;
  const annualRatePct = toAnnualRate(values.ratePct, values.rateBasis) * 100;
  const months = monthsFromTerm(values.term, values.termUnit);

  const interestShare = result.finalBalance > 0 ? (result.totalInterest / result.finalBalance) * 100 : 0;
  const growth = result.totalInvested > 0 ? (result.totalInterest / result.totalInvested) * 100 : 0;

  const balanceSeries = result.schedule.map((row) => row.balance);
  const investedSeries = result.schedule.map((row) => row.invested);

  const applyPreset = (annualPct: number) => {
    patch({ ratePct: annualPct, rateBasis: "ANUAL" });
  };

  return (
    <>
      <div className="mini-summary">
        <div className="cell">
          <span className="k">Valor final</span>
          <span className="v">{money(result.finalBalance)}</span>
        </div>
        <div className="cell">
          <span className="k">Juros</span>
          <span className="v">{money(result.totalInterest)}</span>
        </div>
        <div className="cell">
          <span className="k">Investido</span>
          <span className="v">{money(result.totalInvested)}</span>
        </div>
      </div>

      <div className="app">
        <aside className="rail scroller">
          <Panel title="Quanto você investe" icon={<CoinsIcon />} note={money(values.initial)} open>
            <NumberField
              label="Valor inicial (R$)"
              value={values.initial}
              onChange={(initial) => patch({ initial })}
              min={0}
              step={1000}
              suffix={money(values.initial)}
              slider={{ min: 0, max: 500000, step: 1000 }}
              hint="O que você já tem hoje para aplicar. Pode ser zero — os aportes fazem o resto."
            />
            <NumberField
              label="Aporte mensal (R$)"
              value={values.monthlyContribution}
              onChange={(monthlyContribution) => patch({ monthlyContribution })}
              min={0}
              step={100}
              suffix={`${money(values.monthlyContribution * 12)}/ano`}
              slider={{ min: 0, max: 20000, step: 100 }}
              hint="Entra no fim de cada mês, depois do rendimento — a hipótese conservadora."
            />
          </Panel>

          <Panel
            title="Taxa de juros"
            icon={<BankIcon />}
            note={`${percent(values.ratePct)} ${values.rateBasis === "ANUAL" ? "a.a." : "a.m."}`}
            open
          >
            <Segmented<RateBasis>
              label="A taxa que você informou é"
              value={values.rateBasis}
              onChange={(rateBasis) => patch({ rateBasis })}
              options={[
                { value: "ANUAL", label: "Ao ano" },
                { value: "MENSAL", label: "Ao mês" },
              ]}
            />
            <NumberField
              label={values.rateBasis === "ANUAL" ? "Juros (% ao ano)" : "Juros (% ao mês)"}
              value={values.ratePct}
              onChange={(ratePct) => patch({ ratePct })}
              min={0}
              max={100}
              step={0.05}
              suffix={
                values.rateBasis === "ANUAL"
                  ? `${percent(monthlyRatePct)} a.m.`
                  : `${percent(annualRatePct)} a.a.`
              }
              slider={
                values.rateBasis === "ANUAL"
                  ? { min: 0, max: 30, step: 0.1 }
                  : { min: 0, max: 3, step: 0.05 }
              }
              hint="A conversão entre as bases é composta, não uma divisão por 12: 1% ao mês são 12,68% ao ano."
            />
            <div className="presets">
              {RATE_PRESETS.map((preset) => (
                <button key={preset.label} type="button" onClick={() => applyPreset(preset.annualPct)}>
                  {preset.label} · {percent(preset.annualPct, 1)}
                </button>
              ))}
            </div>
            <p className="hint">
              Taxa nominal ao ano, com a Selic em 14%. A poupança rende 0,5% ao mês mais TR
              enquanto a Selic estiver acima de 8,5%. Rendimento passado não garante rendimento
              futuro, e nenhuma dessas referências desconta inflação nem imposto de renda.
            </p>
          </Panel>

          <Panel title="Por quanto tempo" icon={<SparkIcon />} note={humanMonths(months)} open>
            <Segmented<TermUnit>
              label="Período informado em"
              value={values.termUnit}
              onChange={(termUnit) => patch({ termUnit })}
              options={[
                { value: "ANOS", label: "Anos" },
                { value: "MESES", label: "Meses" },
              ]}
            />
            <NumberField
              label={values.termUnit === "ANOS" ? "Período (anos)" : "Período (meses)"}
              value={values.term}
              onChange={(term) => patch({ term })}
              min={1}
              max={values.termUnit === "ANOS" ? 60 : 720}
              step={1}
              suffix={humanMonths(months)}
              slider={
                values.termUnit === "ANOS" ? { min: 1, max: 40, step: 1 } : { min: 1, max: 480, step: 1 }
              }
              hint="Prazo é o ingrediente mais barato dos juros compostos: dobrar o tempo costuma render mais que dobrar o aporte."
            />
          </Panel>

          <div className="button-row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn ghost" onClick={reset}>
              Restaurar valores padrão
            </button>
          </div>
        </aside>

        <section className="results">
          <div className="tiles">
            <Tile
              hero
              label="Valor final"
              amount={result.finalBalance}
              format={money2}
              detail={`depois de ${humanMonths(months)} a ${percent(annualRatePct)} ao ano`}
            />
            <Tile
              label="Total investido"
              amount={result.totalInvested}
              format={money}
              detail={`${money(values.initial)} de entrada e ${money(values.monthlyContribution)} por mês`}
            />
            <Tile
              label="Total em juros"
              amount={result.totalInterest}
              format={money}
              detail={`${percent(interestShare, 0)} do valor final veio de juros`}
            />
            <Tile
              label="Rendimento sobre o investido"
              amount={growth}
              format={(value) => `${value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`}
              detail="quanto o dinheiro cresceu além do que você depositou"
            />
            <Tile
              label="Juros no último mês"
              amount={result.lastMonthInterest}
              format={money2}
              detail="o quanto o patrimônio rende sozinho no fim do período"
            />
          </div>

          <section className="block">
            <h2>Evolução do patrimônio</h2>
            <p className="blurb">
              A linha cheia é o total acumulado; a tracejada é só o que saiu do seu bolso. A distância
              entre as duas são os juros.
            </p>
            <div className="legend">
              <span className="item">
                <span className="swatch line" /> Total acumulado
              </span>
              <span className="item">
                <span className="swatch line dashed" /> Total investido
              </span>
            </div>
            <LineChart
              series={[
                { label: "Total acumulado", color: "var(--series-1)", points: balanceSeries },
                {
                  label: "Total investido",
                  color: "var(--series-3)",
                  dashed: true,
                  points: investedSeries,
                },
              ]}
              height={280}
              ariaLabel={`Evolução do patrimônio ao longo de ${humanMonths(months)}`}
              formatValue={money}
              tooltipTitle={(month) => `Mês ${month} · ano ${Math.ceil(Math.max(month, 1) / 12)}`}
            />
            <div className={crossover === null ? "callout" : "callout ok"}>
              {crossover === null ? (
                <>
                  <b>Neste prazo, o aporte ainda manda:</b> os juros acumulados não chegam ao total
                  investido. Estenda o período ou aumente a taxa para ver o ponto em que a conta vira.
                </>
              ) : (
                <>
                  <b>No mês {crossover}</b> ({humanMonths(crossover)}) os juros acumulados passam o
                  total investido: daí em diante, a maior parte do seu patrimônio foi feita pelo
                  rendimento, não pelo depósito.
                </>
              )}
            </div>
            <FactList
              title="No fim do período"
              items={[
                { label: "Valor final", value: money2(result.finalBalance) },
                { label: "Total investido", value: money2(result.totalInvested) },
                { label: "Total em juros", value: money2(result.totalInterest) },
                { label: "Juros no último mês", value: money2(result.lastMonthInterest) },
              ]}
            />
          </section>

          <section className="block">
            <h2>Quanto os juros renderam, ano a ano</h2>
            <p className="blurb">
              Cada barra é o patrimônio no fim daquele ano. Passe o mouse para ver a divisão entre
              aporte e juros.
            </p>
            <div className="legend">
              {GROWTH_LEGEND.map((entry) => (
                <span className="item" key={entry.label}>
                  <span className="swatch" style={{ background: entry.color }} /> {entry.label}
                </span>
              ))}
            </div>
            <YearlyGrowthChart years={years} />
            <details style={{ marginTop: 12 }}>
              <summary className="hint" style={{ cursor: "pointer" }}>
                Ver os mesmos dados em tabela
              </summary>
              <div className="scroll-x scroller" style={{ marginTop: 8 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Ano</th>
                      <th className="n">Aportes no ano</th>
                      <th className="n">Juros no ano</th>
                      <th className="n">Total investido</th>
                      <th className="n">Total em juros</th>
                      <th className="n">Patrimônio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {years.map((year) => (
                      <tr key={year.year}>
                        <td>{year.year}º</td>
                        <td className="n">{money(year.contributed)}</td>
                        <td className="n">{money(year.interest)}</td>
                        <td className="n">{money(year.invested)}</td>
                        <td className="n">{money(year.accruedInterest)}</td>
                        <td className="n">{money(year.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>

          <section className="block">
            <h2>De onde vem o valor final</h2>
            <p className="blurb">
              Total de {money(result.finalBalance)} depois de {humanMonths(months)}.
            </p>
            <DonutChart
              slices={[
                { label: "Total investido", value: result.totalInvested, color: "var(--series-1)" },
                { label: "Juros", value: result.totalInterest, color: "var(--series-2)" },
              ]}
              centerLabel="valor final"
              formatValue={money}
              ariaLabel="Composição do valor final entre aportes e juros"
            />
          </section>
        </section>
      </div>
    </>
  );
}
