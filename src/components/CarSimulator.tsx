"use client";

import { useEffect, useState } from "react";
import {
  RATE_SOURCE_OPTIONS,
  effectiveAnnualCost,
  groupByYear,
  iofCredito,
  simulate,
  solveNominalRate,
  undisclosedCost,
  type AmortizationSystem,
  type ExtraStrategy,
  type LoanInput,
  type RateSource,
} from "@/lib/finance";
import { suggestRate, VEHICLE_BANK_RATES, type RateProfile, type VehicleCondition } from "@/lib/rates";
import {
  STATE_OPTIONS,
  carResaleValue,
  findStateVehicleTax,
  monthlyFuelCost,
} from "@/lib/costs";
import { householdIncome } from "@/lib/profile";
import { updateProfile, useProfileState } from "@/lib/useProfile";
import { annualToMonthly, humanMonths, money, money2, monthlyToAnnual, percent } from "@/lib/format";
import { usePersistentState } from "@/lib/usePersistentState";
import { NumberField, Panel, SelectField, Segmented, Tile } from "./controls";
import ProfileSummaryCard from "./ProfileSummaryCard";
import ControlRail from "./ControlRail";
import FactList from "./FactList";
import RateCard from "./RateCard";
import BalanceChart from "./charts/BalanceChart";
import CostBars from "./charts/CostBars";
import DonutChart from "./charts/DonutChart";
import Gauge from "./charts/Gauge";
import LineChart from "./charts/LineChart";
import YearlyStackChart, { stackLegendFor } from "./charts/YearlyStackChart";
import { BankIcon, CarIcon, CoinsIcon, SparkIcon, TaxIcon } from "./icons";
import Link from "next/link";

interface State {
  price: number;
  downPct: number;
  /** Estado que preencheu os impostos: evita sobrescrever ajuste manual a cada render. */
  taxesFromState: string;
  condition: VehicleCondition;
  system: AmortizationSystem;
  rateSource: RateSource;
  monthlyRatePct: number;
  contractCetPct: number;
  months: number;
  registrationFee: number;
  gravame: number;
  includeIof: boolean;
  extraMonthly: number;
  extraAnnual: number;
  extraStrategy: ExtraStrategy;
  ipvaPct: number;
  licensing: number;
  insuranceYearly: number;
  monthlyKm: number;
  kmPerLiter: number;
  fuelPrice: number;
  maintenance: number;
  parking: number;
}

const INITIAL: State = {
  price: 70000,
  downPct: 30,
  taxesFromState: "CE",
  condition: "ZERO_KM",
  system: "PRICE",
  rateSource: "NOMINAL",
  monthlyRatePct: 1.75,
  contractCetPct: 28,
  months: 48,
  registrationFee: 900,
  gravame: 180,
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
};

const COMMITMENT_ZONES = [
  { upTo: 25, color: "var(--good-fill)" },
  { upTo: 35, color: "var(--warn-fill)" },
  { upTo: 60, color: "var(--crit-fill)" },
];

const asPercent = (value: number): string =>
  `${value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`;

function commitmentStatus(commitment: number): { label: string; className: string } {
  if (commitment <= 25) return { label: "confortável", className: "ok" };
  if (commitment <= 35) return { label: "apertado — o carro pesa no orçamento", className: "warn" };
  return { label: "muito alto para um bem que desvaloriza", className: "crit" };
}

export default function CarSimulator() {
  const [values, patch, reset] = usePersistentState<State>("sim-carro-v2", INITIAL);
  const [rateApplied, setRateApplied] = useState(false);
  const { profile } = useProfileState();

  useEffect(() => {
    if (profile.state === values.taxesFromState) return;
    const found = findStateVehicleTax(profile.state);
    if (!found) return;
    patch({
      taxesFromState: profile.state,
      ipvaPct: found.ipvaPct,
      licensing: found.licensing,
    });
  }, [profile.state, values.taxesFromState, patch]);

  const rateProfile: RateProfile = {
    ...profile,
    downPaymentPct: values.downPct,
    months: values.months,
    vehicleCondition: values.condition,
  };
  const suggestion = suggestRate("CARRO", rateProfile);

  const downPayment = (values.price * values.downPct) / 100;
  const baseFinanced = values.price - downPayment;
  const iof = values.includeIof ? iofCredito(baseFinanced, values.months) : 0;
  const bankFees = iof + values.registrationFee + values.gravame;
  const financed = baseFinanced + bankFees;

  const contractShape = {
    principal: financed,
    indexationPct: 0,
    months: values.months,
    system: values.system,
    feeOnBalancePct: 0,
    feeOnAssetPct: 0,
    assetValue: values.price,
    fixedMonthlyFee: 0,
    extraMonthly: 0,
    extraAnnual: 0,
    extraStrategy: values.extraStrategy,
  };
  const cetForRate = (candidateAnnualPct: number) =>
    effectiveAnnualCost(
      simulate({ ...contractShape, annualRatePct: candidateAnnualPct }, false),
      bankFees,
    );

  const impliedAnnualRate =
    values.rateSource === "CET" ? solveNominalRate(values.contractCetPct, cetForRate) : null;
  const annualRatePct = impliedAnnualRate ?? monthlyToAnnual(values.monthlyRatePct);
  const monthlyRatePct =
    impliedAnnualRate === null ? values.monthlyRatePct : annualToMonthly(impliedAnnualRate);

  const loan: LoanInput = {
    principal: financed,
    annualRatePct,
    indexationPct: 0,
    months: values.months,
    system: values.system,
    feeOnBalancePct: 0,
    feeOnAssetPct: 0,
    assetValue: values.price,
    fixedMonthlyFee: 0,
    extraMonthly: values.extraMonthly,
    extraAnnual: values.extraAnnual,
    extraStrategy: values.extraStrategy,
  };

  const baseline = simulate(loan, false);
  const hasExtra = values.extraMonthly > 0 || values.extraAnnual > 0;
  const withExtra = hasExtra ? simulate(loan, true) : baseline;

  const ipvaYearly = values.price * (values.ipvaPct / 100);
  const ipvaMonthly = ipvaYearly / 12;
  const licensingMonthly = values.licensing / 12;
  const insuranceMonthly = values.insuranceYearly / 12;
  const fuelMonthly = monthlyFuelCost(values.monthlyKm, values.kmPerLiter, values.fuelPrice);
  const ownershipMonthly =
    ipvaMonthly +
    licensingMonthly +
    insuranceMonthly +
    fuelMonthly +
    values.maintenance +
    values.parking;
  const totalMonthly = withExtra.firstPayment + ownershipMonthly + values.extraMonthly;

  const contractual = simulate({ ...contractShape, annualRatePct }, false);
  const contractualCet = effectiveAnnualCost(contractual, bankFees);
  const hiddenCost =
    values.rateSource === "AUDITORIA"
      ? undisclosedCost(contractual, values.contractCetPct, baseFinanced)
      : null;
  const income = householdIncome(profile);
  const commitment = income > 0 ? (totalMonthly / income) * 100 : 0;
  const status = commitmentStatus(commitment);

  const years = groupByYear(withExtra.schedule);
  const ownershipOverTerm = ownershipMonthly * withExtra.months;
  const trueCost = downPayment + withExtra.totalPaid + ownershipOverTerm;

  const resaleSeries = withExtra.schedule.map((row) => carResaleValue(values.price, row.month));
  const balanceSeries = withExtra.schedule.map((row) => row.balance);
  const underwaterMonth = withExtra.schedule.findIndex(
    (row, index) => index > 0 && row.balance <= resaleSeries[index],
  );

  const monthlyCosts = withExtra.schedule
    .slice(1)
    .map((row) => row.payment + ownershipMonthly + values.extraMonthly);
  const afterPayoff = Array.from({ length: 12 }, () => ownershipMonthly);
  const monthlyCostSeries = [monthlyCosts[0] ?? ownershipMonthly, ...monthlyCosts, ...afterPayoff];
  const lastMonthlyCost = monthlyCosts[monthlyCosts.length - 1] ?? ownershipMonthly;

  const monthlyRows = [
    { label: "Parcela do financiamento", value: withExtra.firstPayment, emphasis: true },
    { label: "Combustível", value: fuelMonthly, note: `${values.monthlyKm.toLocaleString("pt-BR")} km a ${values.kmPerLiter} km/l` },
    {
      label: "Seguro",
      value: insuranceMonthly,
      note: `${money(values.insuranceYearly)}/ano`,
    },
    {
      label: "IPVA",
      value: ipvaMonthly,
      note: `${percent(values.ipvaPct, 2)} do valor · ${money(ipvaYearly)}/ano`,
    },
    { label: "Manutenção", value: values.maintenance, note: "revisões, pneus, óleo" },
    {
      label: "Licenciamento",
      value: licensingMonthly,
      note: `${money2(values.licensing)}/ano, diluído`,
    },
    { label: "Estacionamento", value: values.parking },
    { label: "Amortização extra planejada", value: values.extraMonthly },
  ];

  const applyRate = () => {
    patch({ monthlyRatePct: Number(annualToMonthly(suggestion.annualRatePct).toFixed(2)) });
    setRateApplied(true);
  };

  return (
    <>
      <div className="mini-summary">
        <div className="cell">
          <span className="k">Parcela</span>
          <span className="v">{money2(withExtra.firstPayment)}</span>
        </div>
        <div className="cell">
          <span className="k">Custo mensal</span>
          <span className="v">{money2(totalMonthly)}</span>
        </div>
        <div className="cell">
          <span className="k">Renda</span>
          <span className="v">{commitment.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%</span>
        </div>
      </div>

      <div className="app">
        <ControlRail>
          <ProfileSummaryCard />
          <RateCard
            kind="CARRO"
            suggestion={suggestion}
            applied={rateApplied}
            onApply={applyRate}
          />

          <Panel title="Veículo e entrada" icon={<CarIcon />} note={money(values.price)} open>
            <NumberField
              label="Valor do veículo"
              value={values.price}
              onChange={(price) => patch({ price })}
              min={10000}
              step={1000}
              suffix={money(values.price)}
              slider={{ min: 20000, max: 400000, step: 1000 }}
            />
            <NumberField
              label="Entrada (%)"
              value={values.downPct}
              onChange={(downPct) => patch({ downPct })}
              min={0}
              max={90}
              suffix={money(downPayment)}
              slider={{ min: 0, max: 90 }}
              hint={
                values.downPct < 20 ? (
                  <>Entrada abaixo de 20% encarece bastante a taxa e pode ser recusada.</>
                ) : (
                  <>
                    Valor financiado: <span className="num">{money(financed)}</span>
                  </>
                )
              }
            />
            <SelectField<VehicleCondition>
              label="Condição do veículo"
              value={values.condition}
              onChange={(condition) => {
                setRateApplied(false);
                patch({ condition });
              }}
              options={[
                { value: "ZERO_KM", label: "0 km" },
                { value: "SEMINOVO", label: "Seminovo (até 3 anos)" },
                { value: "USADO", label: "Usado (acima de 3 anos)" },
              ]}
              hint="Carro usado vale menos como garantia — é o fator que mais mexe na taxa de veículo."
            />
          </Panel>

          <Panel
            title="Financiamento"
            icon={<BankIcon />}
            note={`${percent(monthlyRatePct)} a.m.`}
            open
          >
            <Segmented<RateSource>
              label="A taxa que você tem em mãos"
              value={values.rateSource}
              onChange={(rateSource) => patch({ rateSource })}
              options={RATE_SOURCE_OPTIONS}
              hint={
                values.rateSource === "NOMINAL"
                  ? "A taxa nominal é a que a loja informa. O CET aparece calculado nos resultados."
                  : "O CET só aparece no contrato. Ele embute juros, IOF e tarifas numa única taxa."
              }
            />

            {values.rateSource !== "CET" && (
              <NumberField
                label="Juros (% ao mês)"
                value={values.monthlyRatePct}
                onChange={(monthlyRatePct) => patch({ monthlyRatePct })}
                min={0.3}
                max={5}
                step={0.01}
                suffix={`${percent(monthlyToAnnual(values.monthlyRatePct))} a.a.`}
                slider={{ min: 0.5, max: 4, step: 0.01 }}
              />
            )}

            {values.rateSource !== "NOMINAL" && (
              <NumberField
                label="CET do contrato (% a.a.)"
                value={values.contractCetPct}
                onChange={(contractCetPct) => patch({ contractCetPct })}
                min={0}
                max={120}
                step={0.01}
                suffix={`${percent(annualToMonthly(values.contractCetPct))} a.m.`}
                slider={{ min: 10, max: 80, step: 0.1 }}
                hint="Copie do contrato, onde ele é obrigatório. É o número que fecha juros, IOF e tarifas."
              />
            )}

            {values.rateSource === "CET" && (
              <p className="hint">
                {impliedAnnualRate === null ? (
                  <>
                    Esse CET não fecha com os custos informados: só o IOF e as tarifas já custam
                    mais do que ele. Revise o CET, a tarifa de cadastro ou o gravame.
                  </>
                ) : (
                  <>
                    Taxa nominal implícita: <b>{percent(monthlyRatePct)} a.m.</b> (
                    {percent(impliedAnnualRate)} a.a.) — é ela que está rodando na simulação.
                  </>
                )}
              </p>
            )}

            {values.rateSource === "NOMINAL" && (
              <>
                <div className="presets">
                  <button type="button" className="star" onClick={applyRate}>
                    Seu perfil · {percent(annualToMonthly(suggestion.annualRatePct))} a.m.
                  </button>
                  {VEHICLE_BANK_RATES.map((bank) => (
                    <button
                      key={bank.bank}
                      type="button"
                      onClick={() => patch({ monthlyRatePct: bank.monthlyPct })}
                    >
                      {bank.bank} · {percent(bank.monthlyPct)}
                    </button>
                  ))}
                </div>
                <p className="hint">
                  Taxa de veículo é cotada ao mês, não ao ano. Compare sempre pelo CET, porque IOF e
                  tarifas entram no valor financiado e mudam o custo real.
                </p>
              </>
            )}

            <NumberField
              label="Prazo (meses)"
              value={values.months}
              onChange={(months) => patch({ months })}
              min={12}
              max={60}
              step={6}
              suffix={humanMonths(values.months)}
              slider={{ min: 12, max: 60, step: 6 }}
              hint="Prazos acima de 48 meses costumam ter taxa maior e deixam a dívida acima do valor do carro por mais tempo."
            />
            <Segmented<AmortizationSystem>
              label="Sistema de amortização"
              value={values.system}
              onChange={(system) => patch({ system })}
              options={[
                { value: "PRICE", label: "Price" },
                { value: "SAC", label: "SAC" },
              ]}
              hint="Praticamente todo financiamento de veículo no Brasil é Price, com parcela fixa."
            />
            <NumberField
              label="Tarifa de cadastro (R$)"
              value={values.registrationFee}
              onChange={(registrationFee) => patch({ registrationFee })}
              min={0}
              step={50}
              hint="Cobrada uma vez e normalmente embutida no valor financiado. É negociável."
            />
            <NumberField
              label="Registro de gravame (R$)"
              value={values.gravame}
              onChange={(gravame) => patch({ gravame })}
              min={0}
              step={10}
              hint="Registro da alienação no Detran, entre R$ 60 e R$ 300 conforme o estado. Também entra no valor financiado — e no CET."
            />
            <Segmented<"SIM" | "NAO">
              label="IOF sobre o crédito"
              value={values.includeIof ? "SIM" : "NAO"}
              onChange={(choice) => patch({ includeIof: choice === "SIM" })}
              options={[
                { value: "SIM", label: `Incluir (${money(iof)})` },
                { value: "NAO", label: "Não incluir" },
              ]}
              hint="Imposto federal obrigatório sobre crédito: 0,38% fixo mais 0,0082% ao dia, limitado a 365 dias."
            />
          </Panel>

          <Panel
            title="Amortização extra"
            icon={<SparkIcon />}
            note={hasExtra ? `${money(values.extraMonthly)}/mês` : "sem extra"}
          >
            <NumberField
              label="Extra mensal (R$)"
              value={values.extraMonthly}
              onChange={(extraMonthly) => patch({ extraMonthly })}
              min={0}
              step={100}
              suffix={values.extraMonthly > 0 ? `${money(values.extraMonthly)}/mês` : "sem extra"}
              slider={{ min: 0, max: 5000, step: 100 }}
            />
            <NumberField
              label="Aporte anual (R$)"
              value={values.extraAnnual}
              onChange={(extraAnnual) => patch({ extraAnnual })}
              min={0}
              step={500}
              hint="Décimo terceiro, bônus, restituição do imposto de renda."
            />
            <Segmented<ExtraStrategy>
              label="Estratégia"
              value={values.extraStrategy}
              onChange={(extraStrategy) => patch({ extraStrategy })}
              options={[
                { value: "PRAZO", label: "Reduzir prazo" },
                { value: "PARCELA", label: "Reduzir parcela" },
              ]}
              hint="Em financiamento de veículo, antecipar dá direito a desconto proporcional dos juros futuros (Resolução CMN 4.320)."
            />
          </Panel>

          <Panel
            title="Custo de manter o carro"
            icon={<TaxIcon />}
            note={`${money(ownershipMonthly)}/mês`}
          >
            <SelectField
              label="Estado"
              value={profile.state}
              onChange={(state) => updateProfile({ state })}
              options={STATE_OPTIONS}
              hint={
                <>
                  Vem do seu perfil e vale nos dois simuladores. IPVA e licenciamento mudam por
                  estado — <Link href="/impostos/ipva-por-estado">ver a tabela dos 27</Link>.
                </>
              }
            />
            <NumberField
              label="IPVA (% ao ano sobre o valor)"
              value={values.ipvaPct}
              onChange={(ipvaPct) => patch({ ipvaPct })}
              min={0}
              max={6}
              step={0.25}
              suffix={`${money(ipvaYearly)}/ano · ${money(ipvaMonthly)}/mês`}
              hint="Calculado sobre o valor da tabela FIPE, que cai a cada ano — aqui usamos o valor atual do carro."
            />
            <NumberField
              label="Licenciamento anual (R$)"
              value={values.licensing}
              onChange={(licensing) => patch({ licensing })}
              min={0}
              step={10}
              suffix={`${money2(values.licensing)}/ano · ${money2(licensingMonthly)}/mês`}
            />
            <NumberField
              label="Seguro anual (R$)"
              value={values.insuranceYearly}
              onChange={(insuranceYearly) => patch({ insuranceYearly })}
              min={0}
              step={100}
              suffix={`${money(values.insuranceYearly)}/ano · ${money(insuranceMonthly)}/mês`}
              hint="Não é obrigatório por lei, mas o banco costuma exigir enquanto o carro estiver alienado."
            />
            <NumberField
              label="Quilômetros por mês"
              value={values.monthlyKm}
              onChange={(monthlyKm) => patch({ monthlyKm })}
              min={0}
              step={100}
              suffix={`${money(fuelMonthly)}/mês`}
              slider={{ min: 0, max: 4000, step: 100 }}
            />
            <NumberField
              label="Consumo (km por litro)"
              value={values.kmPerLiter}
              onChange={(kmPerLiter) => patch({ kmPerLiter })}
              min={1}
              max={30}
              step={0.5}
            />
            <NumberField
              label="Preço do combustível (R$/litro)"
              value={values.fuelPrice}
              onChange={(fuelPrice) => patch({ fuelPrice })}
              min={1}
              step={0.1}
            />
            <NumberField
              label="Manutenção média (R$/mês)"
              value={values.maintenance}
              onChange={(maintenance) => patch({ maintenance })}
              min={0}
              step={20}
              hint="Revisões, pneus, óleo. Em carro 0 km é menor nos primeiros anos."
            />
            <NumberField
              label="Estacionamento (R$/mês)"
              value={values.parking}
              onChange={(parking) => patch({ parking })}
              min={0}
              step={50}
            />
          </Panel>

          <div className="button-row" style={{ justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                reset();
                setRateApplied(false);
              }}
            >
              Restaurar valores padrão
            </button>
          </div>
        </ControlRail>

        <section className="results">
          <div className="tiles">
            <Tile
              hero
              label="Parcela"
              amount={withExtra.firstPayment}
              format={money2}
              detail={
                values.system === "PRICE"
                  ? `${values.months}x fixas de ${money2(baseline.firstPayment)}`
                  : `SAC — última parcela ≈ ${money(baseline.lastPayment)}`
              }
            />
            <Tile
              hero
              label="Custo fixo mensal inicial"
              amount={totalMonthly}
              format={money2}
              detail={`parcela, IPVA, licenciamento, seguro, combustível${
                values.extraMonthly > 0 ? ", manutenção e o aporte extra" : " e manutenção"
              } — no 1º mês`}
            />
            <Tile
              label="Renda comprometida"
              amount={commitment}
              format={asPercent}
              detail={`${money2(totalMonthly)} de ${money(income)} por mês, com tudo`}
            >
              <span className={`pill ${status.className}`}>{status.label}</span>
            </Tile>
            <Tile
              label="Depois de quitado"
              amount={ownershipMonthly}
              format={money2}
              detail="o carro continua custando isso por mês"
            />
            <Tile
              label="Quitação"
              value={humanMonths(withExtra.months)}
              detail={
                hasExtra && withExtra.months < baseline.months
                  ? `${baseline.months - withExtra.months} meses antes do contratado`
                  : `prazo contratado: ${humanMonths(values.months)}`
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
          </div>

          <section className="block">
            <h2>Quanto o carro custa por mês, de verdade</h2>
            <p className="blurb">
              A parcela é só uma parte. Estes são todos os gastos recorrentes enquanto o carro for
              seu — a barra compara os tamanhos, o número é o valor exato.
            </p>
            <CostBars
              rows={monthlyRows}
              formatValue={money2}
              totalLabel="Total por mês"
              totalNote={(total) => `${money(total * 12)} por ano`}
            />
            <div className="callout">
              <b>O custo real:</b> somando entrada, todas as parcelas e os gastos de manter o carro
              durante o financiamento, este veículo de {money(values.price)} vai consumir{" "}
              {money(trueCost)} — cerca de{" "}
              {((trueCost / values.price) * 100).toLocaleString("pt-BR", {
                maximumFractionDigits: 0,
              })}
              % do preço de tabela. Depois de quitado, o carro continua custando{" "}
              {money(ownershipMonthly)} por mês.
            </div>
            {contractualCet !== null && (
              <FactList
                title="Custo efetivo total do financiamento"
                items={[
                  { label: "CET ao ano", value: `${percent(contractualCet)} a.a.` },
                  { label: "CET ao mês", value: `${percent(annualToMonthly(contractualCet))} a.m.` },
                  { label: "Taxa nominal", value: `${percent(monthlyRatePct)} a.m.` },
                  { label: "Tarifas embutidas", value: money(bankFees) },
                ]}
              />
            )}
            {hiddenCost !== null && contractualCet !== null && (
              <div className={hiddenCost > 50 ? "callout" : "callout ok"}>
                {hiddenCost > 50 ? (
                  <>
                    <b>Há {money(hiddenCost)} de custo não declarado nesta proposta.</b> Com a taxa
                    de {percent(monthlyRatePct)} a.m. e as tarifas que você informou, o CET
                    fecharia em {percent(contractualCet)} a.a. — o contrato diz{" "}
                    {percent(values.contractCetPct)}. A diferença costuma ser seguro prestamista,
                    tarifa de avaliação do veículo ou serviço de terceiro embutido. Peça a
                    discriminação das tarifas antes de assinar.
                  </>
                ) : (
                  <>
                    <b>A proposta fecha.</b> O CET do contrato ({percent(values.contractCetPct)})
                    corresponde à taxa de {percent(monthlyRatePct)} a.m. com o IOF e as
                    tarifas que você informou — sem custo escondido.
                  </>
                )}
              </div>
            )}
          </section>

          <section className="block">
            <h2>Como o custo mensal evolui</h2>
            <p className="blurb">
              A linha cheia é tudo que sai do bolso em cada mês. A tracejada é o piso: o que continua
              a ser pago depois de quitar o financiamento, enquanto o carro for seu.
            </p>
            <div className="legend">
              <span className="item">
                <span className="swatch line" /> Custo mensal total
              </span>
              <span className="item">
                <span className="swatch line dashed" /> Sem a parcela
              </span>
            </div>
            <LineChart
              series={[
                {
                  label: "Custo mensal total",
                  color: "var(--series-1)",
                  points: monthlyCostSeries,
                },
                {
                  label: "Sem a parcela",
                  color: "var(--series-3)",
                  dashed: true,
                  points: monthlyCostSeries.map(() => ownershipMonthly),
                },
              ]}
              height={260}
              annotations={[
                {
                  month: withExtra.months,
                  value: ownershipMonthly,
                  text: `quitado em ${humanMonths(withExtra.months)}`,
                  color: "var(--series-1)",
                  align: "end",
                },
              ]}
              ariaLabel="Custo mensal do carro mês a mês, até a quitação e depois dela"
              formatValue={money2}
              tooltipTitle={(month) => `Mês ${Math.max(month, 1)}`}
            />
            <div className="compare">
              <div className="c">
                <div className="k">1º mês</div>
                <div className="v">{money(totalMonthly)}</div>
              </div>
              <div className="c">
                <div className="k">Último mês do contrato</div>
                <div className="v">{money(lastMonthlyCost)}</div>
              </div>
              <div className="c save">
                <div className="k">Depois de quitado</div>
                <div className="v">{money(ownershipMonthly)}</div>
              </div>
            </div>
          </section>

          <section className="block">
            <div className="block-head">
              <div>
                <h2>Isso cabe na sua renda?</h2>
                <p className="blurb">
                  Custo mensal total sobre a renda de {money(income)}. Para carro, o limite saudável
                  é mais baixo que o de moradia: é um bem que desvaloriza.
                </p>
              </div>
            </div>
            <Gauge
              value={commitment}
              scaleMax={60}
              zones={COMMITMENT_ZONES}
              statusLabel={status.label}
              statusClass={status.className}
              caption={`Faixas: até 25% confortável, até 35% apertado, acima disso o carro compete com o resto do seu orçamento. Custo mensal de ${money2(totalMonthly)}.`}
            />
          </section>

          <section className="block">
            <h2>Saldo devedor ao longo do tempo</h2>
            <p className="blurb">Passe o mouse ou o dedo sobre o gráfico para ver mês a mês.</p>
            {hasExtra && (
              <div className="legend">
                <span className="item">
                  <span className="swatch line" /> Com amortização extra
                </span>
                <span className="item">
                  <span className="swatch line dashed" /> Sem amortização extra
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
            <h2>Dívida contra o valor do carro</h2>
            <p className="blurb">
              O carro desvaloriza cerca de 20% no primeiro ano e 10% ao ano depois. Enquanto a linha
              da dívida estiver acima da linha do valor, vender o carro não paga o financiamento.
            </p>
            <div className="legend">
              <span className="item">
                <span className="swatch line" style={{ borderTopColor: "var(--series-1)" }} /> Saldo
                devedor
              </span>
              <span className="item">
                <span className="swatch line" style={{ borderTopColor: "var(--series-2)" }} /> Valor
                estimado de revenda
              </span>
            </div>
            <LineChart
              series={[
                { label: "Saldo devedor", color: "var(--series-1)", points: balanceSeries },
                { label: "Valor de revenda", color: "var(--series-2)", points: resaleSeries },
              ]}
              area={false}
              height={260}
              ariaLabel="Comparação entre saldo devedor e valor estimado de revenda do veículo"
              formatValue={money}
              tooltipTitle={(month) => `Mês ${month} · ano ${Math.ceil(Math.max(month, 1) / 12)}`}
            />
            <div className={underwaterMonth > 0 ? "callout ok" : "callout"}>
              {underwaterMonth > 0 ? (
                <>
                  <b>A partir do mês {underwaterMonth}</b> ({humanMonths(underwaterMonth)}) o carro
                  passa a valer mais do que você deve. Antes disso, uma venda ou uma perda total
                  deixaria dívida sobrando.
                </>
              ) : (
                <>
                  <b>Atenção:</b> com esta entrada e este prazo, a dívida fica acima do valor do
                  carro durante todo o contrato. Aumentar a entrada é o que corrige isso.
                </>
              )}
            </div>
          </section>

          <section className="block">
            <h2>Para onde vai cada real pago ao banco</h2>
            <p className="blurb">
              Total de {money(withExtra.totalPaid)} ao longo de {humanMonths(withExtra.months)}.
            </p>
            <DonutChart
              slices={[
                { label: "Valor financiado", value: baseFinanced, color: "var(--series-1)" },
                { label: "Juros", value: withExtra.totalInterest, color: "var(--series-2)" },
                { label: "IOF e tarifas", value: bankFees, color: "var(--series-3)" },
              ]}
              centerLabel="pago ao banco"
              formatValue={money}
              ariaLabel="Composição do total pago ao banco"
            />
          </section>

          <section className="block">
            <h2>Evolução ano a ano</h2>
            <p className="blurb">
              Cada barra é o que saiu do bolso naquele ano. Passe o mouse para ver a divisão.
            </p>
            <div className="legend">
              {stackLegendFor(years).map((entry) => (
                <span className="item" key={entry.label}>
                  <span className="swatch" style={{ background: entry.color }} /> {entry.label}
                </span>
              ))}
            </div>
            <YearlyStackChart years={years} />
            <details style={{ marginTop: 12 }}>
              <summary className="hint" style={{ cursor: "pointer" }}>
                Ver os mesmos dados em tabela
              </summary>
              <div className="scroll-x scroller" style={{ marginTop: 8 }}>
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
                    {years.map((year) => (
                      <tr key={year.year}>
                        <td>{year.year}º</td>
                        <td className="n">{money(year.paid)}</td>
                        <td className="n">{money(year.interest)}</td>
                        <td className="n">{money(year.amortized)}</td>
                        <td className="n">{year.extra > 0 ? money(year.extra) : "—"}</td>
                        <td className="n">{money(year.endingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>

          <section className="block">
            <h2>Entrada e custos da compra</h2>
            <div className="scroll-x scroller">
              <table>
                <tbody>
                  <tr>
                    <td>Entrada ({values.downPct.toLocaleString("pt-BR")}%)</td>
                    <td className="n">{money2(downPayment)}</td>
                  </tr>
                  <tr>
                    <td>Valor a financiar</td>
                    <td className="n">{money2(baseFinanced)}</td>
                  </tr>
                  {values.includeIof && (
                    <tr>
                      <td>IOF (embutido no financiamento)</td>
                      <td className="n">{money2(iof)}</td>
                    </tr>
                  )}
                  {values.registrationFee > 0 && (
                    <tr>
                      <td>Tarifa de cadastro (embutida)</td>
                      <td className="n">{money2(values.registrationFee)}</td>
                    </tr>
                  )}
                  {values.gravame > 0 && (
                    <tr>
                      <td>Registro de gravame (embutido)</td>
                      <td className="n">{money2(values.gravame)}</td>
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
            <div className={profile.savings >= downPayment ? "callout ok" : "callout"}>
              <CoinsIcon />{" "}
              {profile.savings >= downPayment ? (
                <>
                  <b>A entrada está coberta:</b> sua reserva de {money(profile.savings)} paga os{" "}
                  {money(downPayment)} de entrada e ainda sobram{" "}
                  {money(profile.savings - downPayment)} — deixe parte disso como reserva de
                  emergência, não coloque tudo no carro.
                </>
              ) : (
                <>
                  <b>Faltam {money(downPayment - profile.savings)}:</b> a entrada de{" "}
                  {money(downPayment)} está acima da reserva de {money(profile.savings)} que você
                  informou no perfil.
                </>
              )}
            </div>
          </section>
        </section>
      </div>
    </>
  );
}
