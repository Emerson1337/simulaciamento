"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  RATE_SOURCE_OPTIONS,
  effectiveAnnualCost,
  groupByYear,
  simulate,
  solveNominalRate,
  undisclosedCost,
  type AmortizationSystem,
  type ExtraStrategy,
  type LoanInput,
  type RateSource,
} from "@/lib/finance";
import { suggestRate, PROPERTY_BANK_RATES, type RateProfile } from "@/lib/rates";
import {
  CITY_TAXES,
  PROPERTY_INSURANCE,
  PROPERTY_IPTU,
  findCapitalByState,
  findCityTax,
  monthlyIptu,
} from "@/lib/costs";
import { reviewedAt } from "@/lib/market";
import { householdIncome } from "@/lib/profile";
import { updateProfile, useProfileState } from "@/lib/useProfile";
import { humanMonths, money, money2, percent } from "@/lib/format";
import { usePersistentState } from "@/lib/usePersistentState";
import { CheckField, NumberField, Panel, SelectField, Segmented, Tile } from "./controls";
import ProfileSummaryCard from "./ProfileSummaryCard";
import ControlRail from "./ControlRail";
import FactList, { type Fact } from "./FactList";
import RateCard from "./RateCard";
import BalanceChart from "./charts/BalanceChart";
import CostBars from "./charts/CostBars";
import DonutChart from "./charts/DonutChart";
import Gauge from "./charts/Gauge";
import LineChart from "./charts/LineChart";
import PaymentChart from "./charts/PaymentChart";
import YearlyStackChart, { stackLegendFor } from "./charts/YearlyStackChart";
import { BankIcon, CoinsIcon, HouseIcon, ShieldIcon, SparkIcon, TaxIcon } from "./icons";

interface State {
  price: number;
  downPct: number;
  city: string;
  /** Estado que preencheu os impostos: evita sobrescrever ajuste manual a cada render. */
  taxesFromState: string;
  itbiPct: number;
  registry: number;
  sfhDiscount: boolean;
  includeDeed: boolean;
  deedCost: number;
  appraisal: number;
  system: AmortizationSystem;
  rateSource: RateSource;
  ratePct: number;
  contractCetPct: number;
  trPct: number;
  months: number;
  includeInsurance: boolean;
  mipPct: number;
  dfiPct: number;
  adminFee: number;
  extraMonthly: number;
  extraAnnual: number;
  extraStrategy: ExtraStrategy;
  condo: number;
  iptuPct: number;
  venalRatioPct: number;
  useFgts: boolean;
}

const INITIAL: State = {
  price: 300000,
  downPct: 30,
  city: "Fortaleza",
  taxesFromState: "CE",
  itbiPct: 3,
  registry: 3400,
  sfhDiscount: true,
  includeDeed: false,
  deedCost: 3200,
  appraisal: 3100,
  system: "SAC",
  rateSource: "NOMINAL",
  ratePct: 11.5,
  contractCetPct: 14.5,
  trPct: 1,
  months: 360,
  includeInsurance: true,
  mipPct: PROPERTY_INSURANCE.mipMonthlyPct,
  dfiPct: PROPERTY_INSURANCE.dfiMonthlyPct,
  adminFee: PROPERTY_INSURANCE.adminFee,
  extraMonthly: 0,
  extraAnnual: 0,
  extraStrategy: "PRAZO",
  condo: 600,
  iptuPct: 0.6,
  venalRatioPct: PROPERTY_IPTU.venalRatioPct,
  useFgts: true,
};

const COMMITMENT_ZONES = [
  { upTo: 30, color: "var(--good-fill)" },
  { upTo: 35, color: "var(--warn-fill)" },
  { upTo: 60, color: "var(--crit-fill)" },
];

function commitmentStatus(commitment: number): { label: string; className: string } {
  if (commitment <= 30) return { label: "dentro do teto usual de 30%", className: "ok" };
  if (commitment <= 35) return { label: "no limite — bancos podem recusar", className: "warn" };
  return { label: "acima do teto de 30%", className: "crit" };
}

/** O teto do banco olha só a parcela; o orçamento de casa aguenta um pouco mais. */
function housingStatus(commitment: number): { label: string; className: string } {
  if (commitment <= 30) return { label: "cabe no orçamento", className: "ok" };
  if (commitment <= 40) return { label: "aperta o orçamento", className: "warn" };
  return { label: "moradia consome a renda", className: "crit" };
}

const asPercent = (value: number): string =>
  `${value.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`;

export default function PropertySimulator() {
  const [values, patch, reset] = usePersistentState<State>("sim-imovel-v3", INITIAL);
  const [rateApplied, setRateApplied] = useState(false);
  const { profile } = useProfileState();

  const rateProfile: RateProfile = {
    ...profile,
    downPaymentPct: values.downPct,
    months: values.months,
  };
  const suggestion = suggestRate("IMOVEL", rateProfile);

  useEffect(() => {
    if (profile.state === values.taxesFromState) return;
    const capital = findCapitalByState(profile.state);
    if (!capital) return;
    patch({
      taxesFromState: profile.state,
      city: capital.city,
      itbiPct: capital.itbiPct,
      iptuPct: capital.iptuPct,
      registry: capital.registryEstimate,
    });
  }, [profile.state, values.taxesFromState, patch]);

  const financed = values.price * (1 - values.downPct / 100);
  const bankFees = values.appraisal;
  const netReceived = financed - bankFees;

  const contractShape = {
    principal: financed,
    months: values.months,
    system: values.system,
    feeOnBalancePct: values.includeInsurance ? values.mipPct : 0,
    feeOnAssetPct: values.includeInsurance ? values.dfiPct : 0,
    assetValue: values.price,
    fixedMonthlyFee: values.adminFee,
    extraMonthly: 0,
    extraAnnual: 0,
    extraStrategy: values.extraStrategy,
  };

  /** O CET do contrato não embute TR: a correção futura é desconhecida. */
  const contractualSimulation = (annualRatePct: number) =>
    simulate({ ...contractShape, annualRatePct, indexationPct: 0 }, false);
  const cetForRate = (annualRatePct: number) =>
    effectiveAnnualCost(contractualSimulation(annualRatePct), bankFees);

  const impliedRate =
    values.rateSource === "CET" ? solveNominalRate(values.contractCetPct, cetForRate) : null;
  const nominalRatePct = impliedRate ?? values.ratePct;

  const loan: LoanInput = {
    principal: financed,
    annualRatePct: nominalRatePct,
    indexationPct: values.trPct,
    months: values.months,
    system: values.system,
    feeOnBalancePct: values.includeInsurance ? values.mipPct : 0,
    feeOnAssetPct: values.includeInsurance ? values.dfiPct : 0,
    assetValue: values.price,
    fixedMonthlyFee: values.adminFee,
    extraMonthly: values.extraMonthly,
    extraAnnual: values.extraAnnual,
    extraStrategy: values.extraStrategy,
  };

  const baseline = simulate(loan, false);
  const hasExtra = values.extraMonthly > 0 || values.extraAnnual > 0;
  const withExtra = hasExtra ? simulate(loan, true) : baseline;

  const downPayment = (values.price * values.downPct) / 100;
  const itbi = (values.price * values.itbiPct) / 100;
  const registry = values.registry * (values.sfhDiscount ? 0.5 : 1);
  const upfrontRows: { label: string; value: number }[] = [
    { label: `Entrada (${values.downPct.toLocaleString("pt-BR")}%)`, value: downPayment },
    { label: `ITBI (${values.itbiPct.toLocaleString("pt-BR")}%)`, value: itbi },
    {
      label: `Registro no cartório${values.sfhDiscount ? " (desconto SFH de 50%)" : ""}`,
      value: registry,
    },
  ];
  if (values.includeDeed) upfrontRows.push({ label: "Escritura pública", value: values.deedCost });
  upfrontRows.push({ label: "Avaliação e jurídico do banco", value: values.appraisal });
  const upfrontTotal = upfrontRows.reduce((sum, row) => sum + row.value, 0);
  const availableCash = profile.savings + (values.useFgts ? profile.fgtsBalance : 0);

  const contractual = contractualSimulation(nominalRatePct);
  const contractualCet = effectiveAnnualCost(contractual, bankFees);
  const projectedCet = effectiveAnnualCost(baseline, bankFees);
  const hiddenCost =
    values.rateSource === "AUDITORIA"
      ? undisclosedCost(contractual, values.contractCetPct, netReceived)
      : null;
  const income = householdIncome(profile);
  const commitment = income > 0 ? (withExtra.firstPayment / income) * 100 : 0;
  const status = commitmentStatus(commitment);
  const maxInstallment = income * 0.3;

  const venalValue = values.price * (values.venalRatioPct / 100);
  const iptuMonthly = monthlyIptu(values.price, values.iptuPct, values.venalRatioPct);
  const amortizedTotal = Math.max(
    withExtra.totalPaid - withExtra.totalInterest - withExtra.totalFees,
    0,
  );
  const years = groupByYear(withExtra.schedule);
  const breakdown = withExtra.firstBreakdown;

  const monthlyOutflow =
    withExtra.firstPayment + values.condo + iptuMonthly + values.extraMonthly;
  const housingCommitment = income > 0 ? (monthlyOutflow / income) * 100 : 0;
  const housing = housingStatus(housingCommitment);

  const recurringMonthly = values.condo + iptuMonthly;
  const monthlyCosts = withExtra.schedule
    .slice(1)
    .map((row) => row.payment + recurringMonthly + values.extraMonthly);
  const afterPayoff = Array.from({ length: 12 }, () => recurringMonthly);
  const monthlyCostSeries = [monthlyCosts[0] ?? recurringMonthly, ...monthlyCosts, ...afterPayoff];
  const lastMonthlyCost = monthlyCosts[monthlyCosts.length - 1] ?? recurringMonthly;

  const monthlyRows = [
    { label: "Parcela do financiamento", value: withExtra.firstPayment, emphasis: true },
    { label: "Condomínio", value: values.condo },
    {
      label: "IPTU",
      value: iptuMonthly,
      note: `${percent(values.iptuPct, 2)} sobre o valor venal · ${money(iptuMonthly * 12)}/ano`,
    },
    { label: "Amortização extra planejada", value: values.extraMonthly },
  ];

  const installmentFacts: Fact[] = [
    { label: "Amortização", value: money2(breakdown.amortization) },
    { label: "Juros", value: money2(breakdown.interest) },
  ];
  if (values.includeInsurance) {
    installmentFacts.push({ label: "MIP", value: money2(breakdown.feeOnBalance) });
    installmentFacts.push({ label: "DFI", value: money2(breakdown.feeOnAsset) });
  }
  if (values.adminFee > 0) {
    installmentFacts.push({ label: "Tarifa de administração", value: money2(breakdown.fixedFee) });
  }
  if (contractualCet !== null) {
    installmentFacts.push({ label: "CET do contrato", value: `${percent(contractualCet)} a.a.` });
  }
  if (projectedCet !== null && values.trPct > 0) {
    installmentFacts.push({
      label: `CET com TR de ${percent(values.trPct, 1)}`,
      value: `${percent(projectedCet)} a.a.`,
    });
  }

  const applyRate = () => {
    patch({ ratePct: Number(suggestion.annualRatePct.toFixed(2)) });
    setRateApplied(true);
  };

  return (
    <>
      <div className="mini-summary">
        <div className="cell">
          <span className="k">1ª parcela</span>
          <span className="v">{money2(withExtra.firstPayment)}</span>
        </div>
        <div className="cell">
          <span className="k">Custo fixo</span>
          <span className="v">{money2(monthlyOutflow)}</span>
        </div>
        <div className="cell">
          <span className="k">Na compra</span>
          <span className="v">{money(upfrontTotal)}</span>
        </div>
        <div className="cell">
          <span className="k">Renda</span>
          <span className="v">
            {commitment.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%
          </span>
        </div>
      </div>

      <div className="app">
        <ControlRail>
          <ProfileSummaryCard />
          <RateCard
            kind="IMOVEL"
            suggestion={suggestion}
            applied={rateApplied}
            onApply={applyRate}
          />

          <Panel title="Imóvel e entrada" icon={<HouseIcon />} note={money(values.price)} open>
            <NumberField
              label="Valor do imóvel"
              value={values.price}
              onChange={(price) => patch({ price })}
              min={50000}
              step={10000}
              suffix={money(values.price)}
              slider={{ min: 100000, max: 2000000, step: 10000 }}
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
                <>
                  Valor financiado: <span className="num">{money(financed)}</span>
                </>
              }
            />
            <CheckField
              label={`Usar o FGTS do meu perfil (${money(profile.fgtsBalance)}) como parte da entrada`}
              checked={values.useFgts}
              onChange={(useFgts) => patch({ useFgts })}
            />
          </Panel>

          <Panel title="Impostos e cartório" icon={<TaxIcon />} note={money(itbi + registry)}>
            <SelectField
              label="Cidade"
              value={values.city}
              onChange={(city) => {
                const found = findCityTax(city);
                patch({
                  city,
                  taxesFromState: found?.state ?? profile.state,
                  itbiPct: found?.itbiPct ?? values.itbiPct,
                  iptuPct: found?.iptuPct ?? values.iptuPct,
                  registry: found?.registryEstimate ?? values.registry,
                });
                if (found && found.state !== "--") updateProfile({ state: found.state });
              }}
              options={CITY_TAXES.map((entry) => ({
                value: entry.city,
                label: entry.state === "--" ? entry.city : `${entry.city} — ${entry.state}`,
              }))}
              hint={
                <>
                  Vem do estado do seu perfil, na capital. ITBI e IPTU são municipais e mudam com a
                  cidade — <Link href="/impostos/itbi-por-cidade">ver as 27 capitais</Link>.
                </>
              }
            />
            <NumberField
              label="ITBI (%)"
              value={values.itbiPct}
              onChange={(itbiPct) => patch({ itbiPct })}
              min={0}
              max={6}
              step={0.1}
              suffix={money(itbi)}
            />
            <NumberField
              label="Registro no cartório (R$)"
              value={values.registry}
              onChange={(registry) => patch({ registry })}
              min={0}
              step={100}
              hint="Emolumentos variam por estado e por faixa de valor. Confirme no cartório da região."
            />
            <CheckField
              label="Desconto de 50% no registro — primeiro imóvel financiado pelo SFH (Lei 6.015, art. 290)"
              checked={values.sfhDiscount}
              onChange={(sfhDiscount) => patch({ sfhDiscount })}
            />
            <CheckField
              label="Incluir escritura pública — dispensada em compra financiada, porque o contrato do banco já tem força de escritura"
              checked={values.includeDeed}
              onChange={(includeDeed) => patch({ includeDeed })}
            />
            <NumberField
              label="Avaliação e jurídico do banco (R$)"
              value={values.appraisal}
              onChange={(appraisal) => patch({ appraisal })}
              min={0}
              step={100}
            />
          </Panel>

          <Panel
            title="Financiamento"
            icon={<BankIcon />}
            note={`${percent(values.ratePct)} + TR`}
            open
          >
            <Segmented<AmortizationSystem>
              label="Sistema de amortização"
              value={values.system}
              onChange={(system) => patch({ system })}
              options={[
                { value: "SAC", label: "SAC" },
                { value: "PRICE", label: "Price" },
              ]}
              hint="SAC começa com parcela maior e cai todo mês. Price mantém a parcela fixa e cobra mais juros no total."
            />
            <Segmented<RateSource>
              label="A taxa que você tem em mãos"
              value={values.rateSource}
              onChange={(rateSource) => patch({ rateSource })}
              options={RATE_SOURCE_OPTIONS}
              hint={
                values.rateSource === "NOMINAL"
                  ? "A taxa nominal é a que o gerente informa. O CET aparece calculado nos resultados."
                  : "O CET só aparece no contrato. Ele embute juros, seguros e tarifas numa única taxa."
              }
            />

            {values.rateSource !== "CET" && (
              <NumberField
                label="Juros nominais (% a.a. + TR)"
                value={values.ratePct}
                onChange={(ratePct) => patch({ ratePct })}
                min={5}
                max={20}
                step={0.01}
                suffix={`${percent(values.ratePct)} a.a.`}
                slider={{ min: 7, max: 16, step: 0.01 }}
              />
            )}

            {values.rateSource !== "NOMINAL" && (
              <NumberField
                label="CET do contrato (% a.a.)"
                value={values.contractCetPct}
                onChange={(contractCetPct) => patch({ contractCetPct })}
                min={0}
                max={60}
                step={0.01}
                suffix={`${percent(values.contractCetPct)} a.a.`}
                slider={{ min: 8, max: 30, step: 0.01 }}
                hint="Copie do contrato ou da planilha de evolução teórica. É o número que fecha juros, seguros e tarifas."
              />
            )}

            {values.rateSource === "CET" && (
              <p className="hint">
                {impliedRate === null ? (
                  <>
                    Esse CET não fecha com os custos informados: só os seguros e as tarifas já
                    custam mais do que ele. Revise o CET, a tarifa de administração ou a avaliação.
                  </>
                ) : (
                  <>
                    Taxa nominal implícita: <b>{percent(impliedRate)} a.a.</b> — é ela que está
                    rodando na simulação, junto da TR que você estimou.
                  </>
                )}
              </p>
            )}

            {values.rateSource === "NOMINAL" && (
              <>
                <div className="presets">
                  <button type="button" className="star" onClick={applyRate}>
                    Seu perfil · {percent(suggestion.annualRatePct)}
                  </button>
                  {PROPERTY_BANK_RATES.map((bank) => (
                    <button
                      key={bank.bank}
                      type="button"
                      onClick={() => patch({ ratePct: bank.annualPct })}
                    >
                      {bank.bank} · {percent(bank.annualPct)}
                    </button>
                  ))}
                </div>
                <p className="hint">
                  As taxas dos bancos são os mínimos anunciados em {reviewedAt} e pressupõem
                  relacionamento. Sem conta-salário e produtos, a proposta costuma vir acima disso.
                </p>
              </>
            )}

            <NumberField
              label="TR estimada (% a.a.)"
              value={values.trPct}
              onChange={(trPct) => patch({ trPct })}
              min={0}
              max={5}
              step={0.1}
              suffix={`${percent(values.trPct, 1)} a.a.`}
              slider={{ min: 0, max: 3, step: 0.1 }}
              hint="A TR corrige o saldo devedor todo mês. Zere para ver o financiamento sem correção."
            />
            <NumberField
              label="Prazo contratado (meses)"
              value={values.months}
              onChange={(months) => patch({ months })}
              min={24}
              max={420}
              step={12}
              suffix={humanMonths(values.months)}
              slider={{ min: 60, max: 420, step: 12 }}
              hint={
                values.months > suggestion.maxMonths
                  ? `Com ${profile.age} anos, o teto do banco fica em ${suggestion.maxMonths} meses.`
                  : undefined
              }
            />
          </Panel>

          <Panel
            title="Seguros obrigatórios"
            icon={<ShieldIcon />}
            note={values.includeInsurance ? "MIP + DFI" : "sem seguros"}
          >
            <CheckField
              label="Incluir MIP e DFI — exigidos por lei no SFH (Lei 4.380/1964). Desmarque só para ver a parcela sem eles."
              checked={values.includeInsurance}
              onChange={(includeInsurance) => patch({ includeInsurance })}
            />
            {values.includeInsurance && (
              <>
                <NumberField
                  label="MIP (% a.m. sobre o saldo)"
                  value={values.mipPct}
                  onChange={(mipPct) => patch({ mipPct })}
                  min={0}
                  max={0.2}
                  step={0.001}
                  hint="Morte e invalidez permanente. Quanto mais novo o proponente, mais barato."
                />
                <NumberField
                  label="DFI (% a.m. sobre o imóvel)"
                  value={values.dfiPct}
                  onChange={(dfiPct) => patch({ dfiPct })}
                  min={0}
                  max={0.05}
                  step={0.0001}
                  hint="Danos físicos ao imóvel."
                />
              </>
            )}
            <NumberField
              label="Tarifa de administração (R$/mês)"
              value={values.adminFee}
              onChange={(adminFee) => patch({ adminFee })}
              min={0}
              max={100}
              hint="Não é obrigatória por lei e é negociável. Zere para simular sem ela."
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
              slider={{ min: 0, max: 10000, step: 100 }}
            />
            <NumberField
              label="Aporte anual (R$)"
              value={values.extraAnnual}
              onChange={(extraAnnual) => patch({ extraAnnual })}
              min={0}
              step={1000}
              hint="Décimo terceiro, bônus, distribuição de lucros — ou o próprio FGTS, que pode amortizar a cada dois anos."
            />
            <Segmented<ExtraStrategy>
              label="Estratégia"
              value={values.extraStrategy}
              onChange={(extraStrategy) => patch({ extraStrategy })}
              options={[
                { value: "PRAZO", label: "Reduzir prazo" },
                { value: "PARCELA", label: "Reduzir parcela" },
              ]}
              hint="Reduzir prazo economiza mais juros. Reduzir parcela alivia o orçamento mensal."
            />
          </Panel>

          <Panel
            title="Custo de morar"
            icon={<CoinsIcon />}
            note={money(values.condo + iptuMonthly)}
          >
            <NumberField
              label="Condomínio (R$/mês)"
              value={values.condo}
              onChange={(condo) => patch({ condo })}
              min={0}
              step={50}
            />
            <NumberField
              label="IPTU (% ao ano sobre o valor venal)"
              value={values.iptuPct}
              onChange={(iptuPct) => patch({ iptuPct })}
              min={0}
              max={2}
              step={0.05}
              suffix={`${money(iptuMonthly * 12)}/ano · ${money(iptuMonthly)}/mês`}
              slider={{ min: 0, max: 1.5, step: 0.05 }}
              hint={
                <>
                  Preenchido pela cidade escolhida: {values.city} cobra{" "}
                  {percent(values.iptuPct, 2)} ao ano de imóvel residencial.{" "}
                  <Link href="/impostos/itbi-por-cidade#iptu">Comparar as capitais</Link>.
                </>
              }
            />
            <NumberField
              label="Valor venal (% do valor de mercado)"
              value={values.venalRatioPct}
              onChange={(venalRatioPct) => patch({ venalRatioPct })}
              min={20}
              max={100}
              step={5}
              suffix={money(venalValue)}
              slider={{ min: 20, max: 100, step: 5 }}
              hint="É sobre o valor venal que o IPTU incide, não sobre o preço de compra. A prefeitura costuma avaliar abaixo do mercado — o carnê do ano anterior mostra o valor exato."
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
              label="1ª parcela"
              amount={withExtra.firstPayment}
              format={money2}
              detail={
                values.system === "SAC"
                  ? `SAC — cai todo mês (última do contrato ≈ ${money(baseline.lastPayment)})`
                  : "Price — amortização e juros fixos, seguros variam"
              }
            />
            <Tile
              hero
              label="Custo fixo mensal inicial"
              amount={monthlyOutflow}
              format={money2}
              detail={`parcela, condomínio e IPTU${values.extraMonthly > 0 ? " e o aporte extra" : ""} — no 1º mês`}
            />
            <Tile
              label="Renda comprometida"
              amount={housingCommitment}
              format={asPercent}
              detail={`${money2(monthlyOutflow)} de ${money(income)} por mês, com tudo`}
            >
              <span className={`pill ${housing.className}`}>{housing.label}</span>
            </Tile>
            <Tile
              label="Desembolso na compra"
              amount={upfrontTotal}
              format={money}
              detail="entrada, impostos e taxas"
            />
            <Tile
              label="Quitação real"
              value={humanMonths(withExtra.months)}
              detail={
                hasExtra && withExtra.months < baseline.months
                  ? `${baseline.months - withExtra.months} meses antes do contratado`
                  : `prazo contratado: ${humanMonths(values.months)}`
              }
            />
            <Tile
              label="Juros e encargos"
              amount={withExtra.totalInterest + withExtra.totalFees}
              format={money}
              detail={`juros ${money(withExtra.totalInterest)} · seguros e tarifas ${money(withExtra.totalFees)}`}
            />
          </div>

          <section className="block">
            <h2>Custo mensal de moradia no primeiro ano</h2>
            <p className="blurb">Tudo que sai do bolso todo mês, além da parcela.</p>
            <CostBars
              rows={monthlyRows}
              formatValue={money2}
              totalLabel="Total mensal"
              totalNote={(total) => `${money(total * 12)} por ano`}
            />
            <FactList title="Dentro da 1ª parcela" items={installmentFacts} />
            {hiddenCost !== null && contractualCet !== null && (
              <div className={hiddenCost > 50 ? "callout" : "callout ok"}>
                {hiddenCost > 50 ? (
                  <>
                    <b>Há {money(hiddenCost)} de custo não declarado nesta proposta.</b> Com a taxa
                    de {percent(values.ratePct)} e as tarifas que você informou, o CET fecharia em{" "}
                    {percent(contractualCet)} a.a. — o contrato diz{" "}
                    {percent(values.contractCetPct)}. A diferença costuma ser seguro prestamista,
                    tarifa de avaliação ou registro do contrato. Peça a planilha de evolução
                    teórica e a lista de tarifas.
                  </>
                ) : (
                  <>
                    <b>A proposta fecha.</b> O CET do contrato ({percent(values.contractCetPct)})
                    corresponde à taxa de {percent(values.ratePct)} com as tarifas e os seguros que
                    você informou — sem custo escondido.
                  </>
                )}
              </div>
            )}
          </section>

          <section className="block">
            <h2>Como o custo mensal evolui</h2>
            <p className="blurb">
              A linha cheia é tudo que sai do bolso em cada mês. A tracejada é o piso: o que continua
              a ser pago depois de quitar o financiamento.
            </p>
            <div className="legend">
              <span className="item">
                <span className="swatch line" /> Custo mensal total
              </span>
              <span className="item">
                <span className="swatch line dashed" /> Condomínio e IPTU, sem a parcela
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
                  points: monthlyCostSeries.map(() => recurringMonthly),
                },
              ]}
              height={260}
              annotations={[
                {
                  month: withExtra.months,
                  value: recurringMonthly,
                  text: `quitado em ${Math.ceil(withExtra.months / 12)} anos`,
                  color: "var(--series-1)",
                  align: "end",
                },
              ]}
              ariaLabel="Custo mensal de moradia mês a mês, até a quitação e depois dela"
              formatValue={money2}
              tooltipTitle={(month) => `Mês ${Math.max(month, 1)}`}
            />
            <div className="compare">
              <div className="c">
                <div className="k">1º mês</div>
                <div className="v">{money(monthlyOutflow)}</div>
              </div>
              <div className="c">
                <div className="k">Último mês do contrato</div>
                <div className="v">{money(lastMonthlyCost)}</div>
              </div>
              <div className="c save">
                <div className="k">Depois de quitado</div>
                <div className="v">{money(recurringMonthly)}</div>
              </div>
            </div>
          </section>

          <section className="block">
            <h2>Isso cabe na sua renda?</h2>
            <p className="blurb">
              O banco olha só a parcela, e a limita a cerca de 30% da renda comprovada de{" "}
              {money(income)}. O seu orçamento, não: somando condomínio, IPTU e aportes, a moradia
              consome {asPercent(housingCommitment)} da renda.
            </p>
            <Gauge
              value={commitment}
              scaleMax={60}
              zones={COMMITMENT_ZONES}
              statusLabel={status.label}
              statusClass={status.className}
              caption={`Os bancos limitam a parcela a cerca de 30% da renda: ${money(maxInstallment)} no seu caso.`}
            />
            <div className={commitment <= 30 ? "callout ok" : "callout"}>
              {commitment > 30 ? (
                <>
                  <b>Atenção à renda:</b> a parcela máxima aceita fica em torno de{" "}
                  {money(maxInstallment)}. Para aprovar: aumente a entrada, estenda o prazo, componha
                  renda com um segundo proponente no perfil ou escolha um imóvel mais barato.
                </>
              ) : (
                <>
                  <b>Renda compatível:</b> a primeira parcela cabe no teto de 30% da renda
                  comprovada ({money(maxInstallment)}). Somando condomínio e IPTU, a moradia consome{" "}
                  {money(withExtra.firstPayment + values.condo + iptuMonthly)} por mês.
                </>
              )}
            </div>
          </section>

          <section className="block">
            <h2>Saldo devedor ao longo do tempo</h2>
            <p className="blurb">
              Passe o mouse ou o dedo sobre o gráfico para ver o saldo de cada mês.
            </p>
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
                    <div className="k">Economia em juros e encargos</div>
                    <div className="v">
                      {money(
                        baseline.totalInterest +
                          baseline.totalFees -
                          (withExtra.totalInterest + withExtra.totalFees),
                      )}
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
                  <div className="c">
                    <div className="k">Total pago ao banco</div>
                    <div className="v">{money(withExtra.totalPaid)}</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="c">
                    <div className="k">Total pago ao banco</div>
                    <div className="v">{money(baseline.totalPaid)}</div>
                  </div>
                  <div className="c">
                    <div className="k">Quanto disso é juro</div>
                    <div className="v">
                      {((baseline.totalInterest / baseline.totalPaid) * 100).toLocaleString(
                        "pt-BR",
                        { maximumFractionDigits: 0 },
                      )}
                      %
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="block">
            <h2>Como a parcela se comporta</h2>
            <p className="blurb">
              {values.system === "SAC"
                ? "Em SAC a parcela cai todo mês, porque a amortização é fixa e os juros incidem sobre um saldo menor."
                : "Em Price a parcela é fixa; o que a move são os seguros calculados sobre o saldo devedor."}
            </p>
            <PaymentChart schedule={withExtra.schedule} extraMonthly={values.extraMonthly} />
          </section>

          <section className="block">
            <h2>Para onde vai cada real</h2>
            <p className="blurb">
              Total de {money(withExtra.totalPaid)} pago ao banco até a quitação. A amortização
              inclui a correção do saldo pela TR, que é maior que o valor financiado.
            </p>
            <DonutChart
              slices={[
                { label: "Amortização", value: amortizedTotal, color: "var(--series-1)" },
                { label: "Juros", value: withExtra.totalInterest, color: "var(--series-2)" },
                {
                  label: "Seguros e tarifas",
                  value: withExtra.totalFees,
                  color: "var(--series-3)",
                },
              ]}
              centerLabel="pago ao banco"
              formatValue={money}
              ariaLabel="Composição do total pago ao banco"
            />
          </section>

          <section className="block">
            <h2>Evolução ano a ano</h2>
            <p className="blurb">
              Cada barra é o que saiu do bolso naquele ano. No começo, quase tudo é juro.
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
            <h2>Desembolso inicial detalhado</h2>
            <p className="blurb">O que você paga no ato da compra, antes da primeira parcela.</p>
            <CostBars
              rows={upfrontRows}
              formatValue={money2}
              totalLabel="Total no ato da compra"
            />
            <div className={availableCash >= upfrontTotal ? "callout ok" : "callout"}>
              {availableCash >= upfrontTotal ? (
                <>
                  <b>O dinheiro está de pé:</b> sua reserva de {money(profile.savings)}
                  {values.useFgts && profile.fgtsBalance > 0 && (
                    <> mais {money(profile.fgtsBalance)} de FGTS</>
                  )}{" "}
                  cobre os {money(upfrontTotal)} da compra e sobram{" "}
                  {money(availableCash - upfrontTotal)}.
                </>
              ) : (
                <>
                  <b>Faltam {money(upfrontTotal - availableCash)}:</b> a compra exige{" "}
                  {money(upfrontTotal)} e o perfil informa {money(availableCash)} disponíveis. Os
                  custos além da entrada representam{" "}
                  {(((upfrontTotal - downPayment) / values.price) * 100).toLocaleString("pt-BR", {
                    maximumFractionDigits: 1,
                  })}
                  % do valor do imóvel — é a parte que costuma pegar de surpresa.
                </>
              )}
            </div>
          </section>
        </section>
      </div>
    </>
  );
}
