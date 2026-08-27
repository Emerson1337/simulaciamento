"use client";

import { useMemo, useState } from "react";
import {
  effectiveAnnualCost,
  groupByYear,
  iofCredito,
  simulate,
  type AmortizationSystem,
  type ExtraStrategy,
  type LoanInput,
} from "@/lib/finance";
import { suggestRate, VEHICLE_BANK_RATES, type Profile } from "@/lib/rates";
import { STATE_VEHICLE_TAXES, monthlyFuelCost } from "@/lib/costs";
import { annualToMonthly, humanMonths, money, money2, monthlyToAnnual, percent } from "@/lib/format";
import { usePersistentState } from "@/lib/usePersistentState";
import { NumberField, SelectField, Segmented, Tile } from "./controls";
import ProfileForm from "./ProfileForm";
import BalanceChart from "./BalanceChart";

interface State {
  price: number;
  downPct: number;
  uf: string;
  system: AmortizationSystem;
  monthlyRatePct: number;
  months: number;
  registrationFee: number;
  includeIof: boolean;
  extraMonthly: number;
  extraAnnual: number;
  extraStrategy: ExtraStrategy;
  // custos de manter o carro
  ipvaPct: number;
  licensing: number;
  insuranceYearly: number;
  monthlyKm: number;
  kmPerLiter: number;
  fuelPrice: number;
  maintenance: number;
  parking: number;
  // perfil
  age: number;
  income: number;
  incomeType: Profile["incomeType"];
  scoreBand: Profile["scoreBand"];
  relationship: Profile["relationship"];
  cleanRecord: boolean;
  condition: NonNullable<Profile["vehicleCondition"]>;
}

const INITIAL: State = {
  price: 90000,
  downPct: 30,
  uf: "CE",
  system: "PRICE",
  monthlyRatePct: 1.75,
  months: 48,
  registrationFee: 900,
  includeIof: true,
  extraMonthly: 0,
  extraAnnual: 0,
  extraStrategy: "PRAZO",
  ipvaPct: 3,
  licensing: 220.46,
  insuranceYearly: 3200,
  monthlyKm: 1000,
  kmPerLiter: 11,
  fuelPrice: 6.2,
  maintenance: 180,
  parking: 0,
  age: 30,
  income: 8000,
  incomeType: "CLT",
  scoreBand: "701_850",
  relationship: "CONTA",
  cleanRecord: true,
  condition: "ZERO_KM",
};

export default function CarSimulator() {
  const [s, patch, reset] = usePersistentState<State>("sim-carro-v1", INITIAL);
  const [rateApplied, setRateApplied] = useState(false);

  const profile: Profile = {
    age: s.age,
    monthlyIncome: s.income,
    incomeType: s.incomeType,
    scoreBand: s.scoreBand,
    relationship: s.relationship,
    cleanRecord: s.cleanRecord,
    downPaymentPct: s.downPct,
    months: s.months,
    vehicleCondition: s.condition,
  };
  const suggestion = useMemo(() => suggestRate("CARRO", profile), [
    s.age,
    s.income,
    s.incomeType,
    s.scoreBand,
    s.relationship,
    s.cleanRecord,
    s.downPct,
    s.months,
    s.condition,
  ]);

  const downPayment = (s.price * s.downPct) / 100;
  const baseFinanced = s.price - downPayment;
  const iof = s.includeIof ? iofCredito(baseFinanced, s.months) : 0;
  // IOF e tarifa de cadastro normalmente são embutidos no valor financiado.
  const financed = baseFinanced + iof + s.registrationFee;
  const annualRatePct = monthlyToAnnual(s.monthlyRatePct);

  const loan: LoanInput = {
    principal: financed,
    annualRatePct,
    indexationPct: 0, // financiamento de veículo é prefixado, sem correção
    months: s.months,
    system: s.system,
    feeOnBalancePct: 0,
    feeOnAssetPct: 0,
    assetValue: s.price,
    fixedMonthlyFee: 0,
    extraMonthly: s.extraMonthly,
    extraAnnual: s.extraAnnual,
    extraStrategy: s.extraStrategy,
  };

  const baseline = useMemo(() => simulate(loan, false), [JSON.stringify(loan)]);
  const hasExtra = s.extraMonthly > 0 || s.extraAnnual > 0;
  const withExtra = useMemo(
    () => (hasExtra ? simulate(loan, true) : baseline),
    [JSON.stringify(loan), hasExtra, baseline],
  );

  // --- custo de manter o carro ---
  const ipvaMonthly = (s.price * (s.ipvaPct / 100)) / 12;
  const licensingMonthly = s.licensing / 12;
  const insuranceMonthly = s.insuranceYearly / 12;
  const fuelMonthly = monthlyFuelCost(s.monthlyKm, s.kmPerLiter, s.fuelPrice);
  const ownershipMonthly =
    ipvaMonthly + licensingMonthly + insuranceMonthly + fuelMonthly + s.maintenance + s.parking;
  const totalMonthly = withExtra.firstPayment + ownershipMonthly;

  const cet = effectiveAnnualCost(withExtra, iof + s.registrationFee);
  const commitment = s.income > 0 ? (totalMonthly / s.income) * 100 : 0;
  const commitClass = commitment <= 20 ? "ok" : commitment <= 30 ? "warn" : "crit";

  const years = groupByYear(withExtra.schedule);

  // Custo total de propriedade ao longo do financiamento.
  const ownershipOverTerm = ownershipMonthly * withExtra.months;
  const trueCost = downPayment + withExtra.totalPaid + ownershipOverTerm;

  const applyRate = () => {
    patch({
      monthlyRatePct: Number(annualToMonthly(suggestion.annualRatePct).toFixed(2)),
    });
    setRateApplied(true);
  };

  return (
    <div className="app">
      <aside className="rail">
        <ProfileForm
          kind="CARRO"
          profile={profile}
          onChange={(p) => {
            setRateApplied(false);
            patch({
              age: p.age ?? s.age,
              income: p.monthlyIncome ?? s.income,
              incomeType: p.incomeType ?? s.incomeType,
              scoreBand: p.scoreBand ?? s.scoreBand,
              relationship: p.relationship ?? s.relationship,
              cleanRecord: p.cleanRecord ?? s.cleanRecord,
              condition: p.vehicleCondition ?? s.condition,
            });
          }}
          suggestion={suggestion}
          onApply={applyRate}
          applied={rateApplied}
        />

        <fieldset className="card">
          <legend>Veículo e entrada</legend>
          <NumberField
            label="Valor do veículo"
            value={s.price}
            onChange={(price) => patch({ price })}
            min={10000}
            step={1000}
            suffix={money(s.price)}
            slider={{ min: 20000, max: 400000, step: 1000 }}
          />
          <NumberField
            label="Entrada (%)"
            value={s.downPct}
            onChange={(downPct) => patch({ downPct })}
            min={0}
            max={90}
            suffix={money(downPayment)}
            slider={{ min: 0, max: 90 }}
            hint={
              s.downPct < 20 ? (
                <>Entrada abaixo de 20% encarece bastante a taxa e pode ser recusada.</>
              ) : (
                <>Valor financiado: <span className="num">{money(financed)}</span></>
              )
            }
          />
        </fieldset>

        <fieldset className="card">
          <legend>Financiamento</legend>
          <NumberField
            label="Juros (% ao mês)"
            value={s.monthlyRatePct}
            onChange={(monthlyRatePct) => patch({ monthlyRatePct })}
            min={0.3}
            max={5}
            step={0.01}
            suffix={`${percent(annualRatePct)} a.a.`}
            slider={{ min: 0.5, max: 4, step: 0.01 }}
          />
          <div className="presets">
            <button type="button" className="star" onClick={applyRate}>
              Seu perfil · {percent(annualToMonthly(suggestion.annualRatePct))} a.m.
            </button>
            {VEHICLE_BANK_RATES.map((b) => (
              <button
                key={b.bank}
                type="button"
                onClick={() => patch({ monthlyRatePct: b.monthlyPct })}
              >
                {b.bank} · {percent(b.monthlyPct)}
              </button>
            ))}
          </div>
          <p className="hint">
            Taxa de veículo é cotada ao mês, não ao ano. Compare sempre pelo CET, porque IOF e
            tarifa de cadastro entram no valor financiado e mudam o custo real.
          </p>
          <NumberField
            label="Prazo (meses)"
            value={s.months}
            onChange={(months) => patch({ months })}
            min={12}
            max={60}
            step={6}
            suffix={humanMonths(s.months)}
            slider={{ min: 12, max: 60, step: 6 }}
            hint="Prazos acima de 48 meses costumam ter taxa maior e deixam a dívida acima do valor do carro por mais tempo."
          />
          <Segmented<AmortizationSystem>
            label="Sistema de amortização"
            value={s.system}
            onChange={(system) => patch({ system })}
            options={[
              { value: "PRICE", label: "Price" },
              { value: "SAC", label: "SAC" },
            ]}
            hint="Praticamente todo financiamento de veículo no Brasil é Price, com parcela fixa."
          />
          <NumberField
            label="Tarifa de cadastro (R$)"
            value={s.registrationFee}
            onChange={(registrationFee) => patch({ registrationFee })}
            min={0}
            step={50}
            hint="Cobrada uma vez e normalmente embutida no valor financiado. É negociável."
          />
          <NumberField
            label="IOF"
            value={s.includeIof ? 1 : 0}
            onChange={(v) => patch({ includeIof: v > 0 })}
            min={0}
            max={1}
            suffix={s.includeIof ? money(iof) : "não incluso"}
            hint="Imposto federal obrigatório sobre crédito: 0,38% fixo mais 0,0082% ao dia, limitado a 365 dias. Use 1 para incluir e 0 para excluir."
          />
        </fieldset>

        <fieldset className="card">
          <legend>Amortização extra</legend>
          <NumberField
            label="Extra mensal (R$)"
            value={s.extraMonthly}
            onChange={(extraMonthly) => patch({ extraMonthly })}
            min={0}
            step={100}
            suffix={s.extraMonthly > 0 ? `${money(s.extraMonthly)}/mês` : "sem extra"}
            slider={{ min: 0, max: 5000, step: 100 }}
          />
          <NumberField
            label="Aporte anual (R$)"
            value={s.extraAnnual}
            onChange={(extraAnnual) => patch({ extraAnnual })}
            min={0}
            step={500}
          />
          <Segmented<ExtraStrategy>
            label="Estratégia"
            value={s.extraStrategy}
            onChange={(extraStrategy) => patch({ extraStrategy })}
            options={[
              { value: "PRAZO", label: "Reduzir prazo" },
              { value: "PARCELA", label: "Reduzir parcela" },
            ]}
            hint="Em financiamento de veículo, antecipar dá direito a desconto proporcional dos juros futuros (Resolução CMN 4.320)."
          />
        </fieldset>

        <fieldset className="card">
          <legend>Custo de manter o carro</legend>
          <SelectField
            label="Estado"
            value={s.uf}
            onChange={(uf) => {
              const found = STATE_VEHICLE_TAXES.find((x) => x.state === uf);
              patch({
                uf,
                ipvaPct: found?.ipvaPct ?? s.ipvaPct,
                licensing: found?.licensing ?? s.licensing,
              });
            }}
            options={STATE_VEHICLE_TAXES.map((x) => ({ value: x.state, label: x.name }))}
          />
          <NumberField
            label="IPVA (% ao ano sobre o valor)"
            value={s.ipvaPct}
            onChange={(ipvaPct) => patch({ ipvaPct })}
            min={0}
            max={6}
            step={0.5}
            suffix={`${money(ipvaMonthly)}/mês`}
            hint="Calculado sobre o valor da tabela FIPE, que cai a cada ano — aqui usamos o valor atual do carro."
          />
          <NumberField
            label="Licenciamento anual (R$)"
            value={s.licensing}
            onChange={(licensing) => patch({ licensing })}
            min={0}
            step={10}
            suffix={`${money2(licensingMonthly)}/mês`}
          />
          <NumberField
            label="Seguro anual (R$)"
            value={s.insuranceYearly}
            onChange={(insuranceYearly) => patch({ insuranceYearly })}
            min={0}
            step={100}
            suffix={`${money(insuranceMonthly)}/mês`}
            hint="Não é obrigatório por lei, mas o banco costuma exigir enquanto o carro estiver alienado."
          />
          <NumberField
            label="Quilômetros por mês"
            value={s.monthlyKm}
            onChange={(monthlyKm) => patch({ monthlyKm })}
            min={0}
            step={100}
            suffix={`${money(fuelMonthly)}/mês`}
            slider={{ min: 0, max: 4000, step: 100 }}
          />
          <NumberField
            label="Consumo (km por litro)"
            value={s.kmPerLiter}
            onChange={(kmPerLiter) => patch({ kmPerLiter })}
            min={1}
            max={30}
            step={0.5}
          />
          <NumberField
            label="Preço do combustível (R$/litro)"
            value={s.fuelPrice}
            onChange={(fuelPrice) => patch({ fuelPrice })}
            min={1}
            step={0.1}
          />
          <NumberField
            label="Manutenção média (R$/mês)"
            value={s.maintenance}
            onChange={(maintenance) => patch({ maintenance })}
            min={0}
            step={20}
            hint="Revisões, pneus, óleo. Em carro 0 km é menor nos primeiros anos."
          />
          <NumberField
            label="Estacionamento (R$/mês)"
            value={s.parking}
            onChange={(parking) => patch({ parking })}
            min={0}
            step={50}
          />
        </fieldset>

        <div className="reset-row">
          <button
            type="button"
            onClick={() => {
              reset();
              setRateApplied(false);
            }}
          >
            Restaurar valores padrão
          </button>
        </div>
      </aside>

      <section className="results">
        <div className="tiles">
          <Tile
            hero
            label="Parcela"
            amount={withExtra.firstPayment}
            format={money2}
            detail={
              s.system === "PRICE"
                ? `${s.months}x fixas de ${money2(baseline.firstPayment)}`
                : `SAC — última parcela ≈ ${money(baseline.lastPayment)}`
            }
          />
          <Tile
            label="Custo mensal total"
            amount={totalMonthly}
            format={money2}
            detail="parcela mais IPVA, seguro, combustível e manutenção"
          />
          <Tile
            label="Quitação"
            value={humanMonths(withExtra.months)}
            detail={
              hasExtra && withExtra.months < baseline.months
                ? `${baseline.months - withExtra.months} meses antes do contratado`
                : `prazo contratado: ${humanMonths(s.months)}`
            }
          />
          <Tile
            label="Juros totais"
            amount={withExtra.totalInterest}
            format={money}
            detail={`${((withExtra.totalInterest / financed) * 100).toLocaleString("pt-BR", {
              maximumFractionDigits: 0,
            })}% sobre o valor financiado`}
          />
          <Tile
            label="Comprometimento de renda"
            amount={commitment}
            format={(v) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`}
          >
            <span className={`pill ${commitClass}`}>
              {commitment <= 20
                ? "confortável"
                : commitment <= 30
                  ? "apertado — carro pesa no orçamento"
                  : "muito alto para um bem que desvaloriza"}
            </span>
          </Tile>
        </div>

        <section className="block">
          <h2>Quanto o carro custa por mês, de verdade</h2>
          <p className="blurb">
            A parcela é só uma parte. Estes são todos os gastos recorrentes enquanto o carro for seu.
          </p>
          <div className="scroll-x">
            <table>
              <tbody>
                <tr>
                  <td>Parcela do financiamento</td>
                  <td className="n">{money2(withExtra.firstPayment)}</td>
                </tr>
                <tr>
                  <td>IPVA ({percent(s.ipvaPct, 1)} ao ano, diluído)</td>
                  <td className="n">{money2(ipvaMonthly)}</td>
                </tr>
                <tr>
                  <td>Licenciamento anual, diluído</td>
                  <td className="n">{money2(licensingMonthly)}</td>
                </tr>
                <tr>
                  <td>Seguro</td>
                  <td className="n">{money2(insuranceMonthly)}</td>
                </tr>
                <tr>
                  <td>
                    Combustível ({s.monthlyKm.toLocaleString("pt-BR")} km a {s.kmPerLiter} km/l)
                  </td>
                  <td className="n">{money2(fuelMonthly)}</td>
                </tr>
                <tr>
                  <td>Manutenção</td>
                  <td className="n">{money2(s.maintenance)}</td>
                </tr>
                {s.parking > 0 && (
                  <tr>
                    <td>Estacionamento</td>
                    <td className="n">{money2(s.parking)}</td>
                  </tr>
                )}
                <tr className="total">
                  <td>Total por mês</td>
                  <td className="n">{money2(totalMonthly)}</td>
                </tr>
                <tr className="sub">
                  <td>Sem a parcela, depois de quitado</td>
                  <td className="n">{money2(ownershipMonthly)}</td>
                </tr>
                {cet !== null && (
                  <tr className="sub">
                    <td>CET aproximado do financiamento</td>
                    <td className="n">
                      {percent(cet)} a.a. · {percent(annualToMonthly(cet))} a.m.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="callout">
            <b>O custo real:</b> somando entrada, todas as parcelas e os gastos de manter o carro
            durante o financiamento, este veículo de {money(s.price)} vai consumir{" "}
            {money(trueCost)} — cerca de{" "}
            {((trueCost / s.price) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}% do
            preço de tabela. Diferente de um imóvel, um carro desvaloriza: parte desse dinheiro não
            volta.
          </div>
        </section>

        <section className="block">
          <h2>Entrada e custos da compra</h2>
          <div className="scroll-x">
            <table>
              <tbody>
                <tr>
                  <td>Entrada ({s.downPct.toLocaleString("pt-BR")}%)</td>
                  <td className="n">{money2(downPayment)}</td>
                </tr>
                <tr>
                  <td>Valor a financiar</td>
                  <td className="n">{money2(baseFinanced)}</td>
                </tr>
                {s.includeIof && (
                  <tr>
                    <td>IOF (embutido no financiamento)</td>
                    <td className="n">{money2(iof)}</td>
                  </tr>
                )}
                {s.registrationFee > 0 && (
                  <tr>
                    <td>Tarifa de cadastro (embutida)</td>
                    <td className="n">{money2(s.registrationFee)}</td>
                  </tr>
                )}
                <tr className="total">
                  <td>Total financiado</td>
                  <td className="n">{money2(financed)}</td>
                </tr>
                <tr className="sub">
                  <td>Total pago ao banco ao longo do contrato</td>
                  <td className="n">{money2(withExtra.totalPaid)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="block">
          <h2>Saldo devedor ao longo do tempo</h2>
          <p className="blurb">
            Passe o mouse ou o dedo sobre o gráfico para ver o saldo de cada mês.
          </p>
          {hasExtra && (
            <div className="legend">
              <span>
                <span className="sw" /> Com amortização extra
              </span>
              <span>
                <span className="sw b" /> Sem amortização extra
              </span>
            </div>
          )}
          <BalanceChart
            withExtra={withExtra.schedule}
            baseline={hasExtra ? baseline.schedule : null}
          />
          <div className="compare">
            {hasExtra ? (
              <>
                <div className="c save">
                  <div className="k">Economia em juros</div>
                  <div className="v">
                    {money(baseline.totalInterest - withExtra.totalInterest)}
                  </div>
                </div>
                <div className="c">
                  <div className="k">Tempo poupado</div>
                  <div className="v">
                    {baseline.months > withExtra.months
                      ? humanMonths(baseline.months - withExtra.months)
                      : "—"}
                  </div>
                </div>
                <div className="c">
                  <div className="k">Total em extras</div>
                  <div className="v">{money(withExtra.totalExtra)}</div>
                </div>
              </>
            ) : (
              <>
                <div className="c">
                  <div className="k">Total pago ao banco</div>
                  <div className="v">{money(baseline.totalPaid)}</div>
                </div>
                <div className="c">
                  <div className="k">Juros sobre o financiado</div>
                  <div className="v">
                    {((baseline.totalInterest / financed) * 100).toLocaleString("pt-BR", {
                      maximumFractionDigits: 0,
                    })}
                    %
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="block">
          <h2>Evolução ano a ano</h2>
          <div className="scroll-x">
            <table>
              <thead>
                <tr>
                  <th>Ano</th>
                  <th className="n">Pago no ano</th>
                  <th className="n">Juros</th>
                  <th className="n">Amortizado</th>
                  <th className="n">Extras</th>
                  <th className="n">Saldo final</th>
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year}>
                    <td>{y.year}º</td>
                    <td className="n">{money(y.paid)}</td>
                    <td className="n">{money(y.interest)}</td>
                    <td className="n">{money(y.amortized)}</td>
                    <td className="n">{y.extra > 0 ? money(y.extra) : "—"}</td>
                    <td className="n">{money(y.endingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}
