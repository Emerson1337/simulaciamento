"use client";

import { useMemo, useState } from "react";
import {
  effectiveAnnualCost,
  groupByYear,
  simulate,
  type AmortizationSystem,
  type ExtraStrategy,
  type LoanInput,
} from "@/lib/finance";
import { suggestRate, PROPERTY_BANK_RATES, type Profile } from "@/lib/rates";
import { CITY_TAXES, PROPERTY_INSURANCE } from "@/lib/costs";
import { humanMonths, money, money2, percent } from "@/lib/format";
import { usePersistentState } from "@/lib/usePersistentState";
import { CheckField, NumberField, SelectField, Segmented, Tile } from "./controls";
import ProfileForm from "./ProfileForm";
import BalanceChart from "./BalanceChart";

interface State {
  price: number;
  downPct: number;
  city: string;
  itbiPct: number;
  registry: number;
  sfhDiscount: boolean;
  includeDeed: boolean;
  deedCost: number;
  appraisal: number;
  system: AmortizationSystem;
  ratePct: number;
  rateTouched: boolean;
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
  iptu: number;
  // perfil
  age: number;
  income: number;
  incomeType: Profile["incomeType"];
  scoreBand: Profile["scoreBand"];
  relationship: Profile["relationship"];
  cleanRecord: boolean;
}

const INITIAL: State = {
  price: 400000,
  downPct: 30,
  city: "Fortaleza",
  itbiPct: 3,
  registry: 3400,
  sfhDiscount: true,
  includeDeed: false,
  deedCost: 3200,
  appraisal: 3100,
  system: "SAC",
  ratePct: 11.5,
  rateTouched: false,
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
  iptu: 120,
  age: 30,
  income: 12000,
  incomeType: "CLT",
  scoreBand: "701_850",
  relationship: "CONTA",
  cleanRecord: true,
};

export default function PropertySimulator() {
  const [s, patch, reset] = usePersistentState<State>("sim-imovel-v1", INITIAL);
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
  };
  const suggestion = useMemo(() => suggestRate("IMOVEL", profile), [
    s.age,
    s.income,
    s.incomeType,
    s.scoreBand,
    s.relationship,
    s.cleanRecord,
    s.downPct,
    s.months,
  ]);

  const financed = s.price * (1 - s.downPct / 100);

  const loan: LoanInput = {
    principal: financed,
    annualRatePct: s.ratePct,
    indexationPct: s.trPct,
    months: s.months,
    system: s.system,
    feeOnBalancePct: s.includeInsurance ? s.mipPct : 0,
    feeOnAssetPct: s.includeInsurance ? s.dfiPct : 0,
    assetValue: s.price,
    fixedMonthlyFee: s.adminFee,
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

  const downPayment = (s.price * s.downPct) / 100;
  const itbi = (s.price * s.itbiPct) / 100;
  const registry = s.registry * (s.sfhDiscount ? 0.5 : 1);
  const upfrontRows: [string, number][] = [
    [`Entrada (${s.downPct.toLocaleString("pt-BR")}%)`, downPayment],
    [`ITBI (${s.itbiPct.toLocaleString("pt-BR")}%)`, itbi],
    [`Registro no cartório${s.sfhDiscount ? " (desconto SFH de 50%)" : ""}`, registry],
  ];
  if (s.includeDeed) upfrontRows.push(["Escritura pública", s.deedCost]);
  upfrontRows.push(["Avaliação e análise jurídica do banco", s.appraisal]);
  const upfrontTotal = upfrontRows.reduce((sum, [, v]) => sum + v, 0);

  const cet = effectiveAnnualCost(withExtra, s.appraisal);
  const monthlyHousing = withExtra.firstPayment + s.condo + s.iptu;
  const commitment = s.income > 0 ? (withExtra.firstPayment / s.income) * 100 : 0;
  const commitClass = commitment <= 30 ? "ok" : commitment <= 35 ? "warn" : "crit";
  const maxInstallment = s.income * 0.3;

  const years = groupByYear(withExtra.schedule);
  const fb = withExtra.firstBreakdown;

  const applyRate = () => {
    patch({ ratePct: Number(suggestion.annualRatePct.toFixed(2)), rateTouched: true });
    setRateApplied(true);
  };

  return (
    <div className="app">
      <aside className="rail">
        <ProfileForm
          kind="IMOVEL"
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
            });
          }}
          suggestion={suggestion}
          onApply={applyRate}
          applied={rateApplied}
        />

        <fieldset className="card">
          <legend>Imóvel e entrada</legend>
          <NumberField
            label="Valor do imóvel"
            value={s.price}
            onChange={(price) => patch({ price })}
            min={50000}
            step={10000}
            suffix={money(s.price)}
            slider={{ min: 100000, max: 2000000, step: 10000 }}
          />
          <NumberField
            label="Entrada (%)"
            value={s.downPct}
            onChange={(downPct) => patch({ downPct })}
            min={0}
            max={90}
            suffix={money(downPayment)}
            slider={{ min: 0, max: 90 }}
            hint={<>Valor financiado: <span className="num">{money(financed)}</span></>}
          />
        </fieldset>

        <fieldset className="card">
          <legend>Impostos e cartório</legend>
          <SelectField
            label="Cidade"
            value={s.city}
            onChange={(city) => {
              const found = CITY_TAXES.find((c) => c.city === city);
              patch({
                city,
                itbiPct: found?.itbiPct ?? s.itbiPct,
                registry: found?.registryEstimate ?? s.registry,
              });
            }}
            options={CITY_TAXES.map((c) => ({
              value: c.city,
              label: c.state === "--" ? c.city : `${c.city} — ${c.state}`,
            }))}
            hint="O ITBI é municipal. Confirme a alíquota no site da prefeitura antes de fechar negócio."
          />
          <NumberField
            label="ITBI (%)"
            value={s.itbiPct}
            onChange={(itbiPct) => patch({ itbiPct })}
            min={0}
            max={6}
            step={0.1}
            suffix={money(itbi)}
          />
          <NumberField
            label="Registro no cartório (R$)"
            value={s.registry}
            onChange={(registry) => patch({ registry })}
            min={0}
            step={100}
            hint="Emolumentos variam por estado e por faixa de valor. Confirme no cartório da região."
          />
          <CheckField
            label="Desconto de 50% no registro — primeiro imóvel financiado pelo SFH (Lei 6.015, art. 290)"
            checked={s.sfhDiscount}
            onChange={(sfhDiscount) => patch({ sfhDiscount })}
          />
          <CheckField
            label="Incluir escritura pública — dispensada em compra financiada, porque o contrato do banco já tem força de escritura"
            checked={s.includeDeed}
            onChange={(includeDeed) => patch({ includeDeed })}
          />
          <NumberField
            label="Avaliação e jurídico do banco (R$)"
            value={s.appraisal}
            onChange={(appraisal) => patch({ appraisal })}
            min={0}
            step={100}
          />
        </fieldset>

        <fieldset className="card">
          <legend>Financiamento</legend>
          <Segmented<AmortizationSystem>
            label="Sistema de amortização"
            value={s.system}
            onChange={(system) => patch({ system })}
            options={[
              { value: "SAC", label: "SAC" },
              { value: "PRICE", label: "Price" },
            ]}
            hint="SAC começa com parcela maior e cai todo mês. Price mantém a parcela fixa e cobra mais juros no total."
          />
          <NumberField
            label="Juros nominais (% a.a. + TR)"
            value={s.ratePct}
            onChange={(ratePct) => patch({ ratePct, rateTouched: true })}
            min={5}
            max={20}
            step={0.01}
            suffix={`${percent(s.ratePct)} a.a.`}
            slider={{ min: 7, max: 16, step: 0.01 }}
          />
          <div className="presets">
            <button type="button" className="star" onClick={applyRate}>
              Seu perfil · {percent(suggestion.annualRatePct)}
            </button>
            {PROPERTY_BANK_RATES.map((b) => (
              <button
                key={b.bank}
                type="button"
                onClick={() => patch({ ratePct: b.annualPct, rateTouched: true })}
              >
                {b.bank} · {percent(b.annualPct)}
              </button>
            ))}
          </div>
          <p className="hint">
            As taxas dos bancos são os mínimos anunciados em agosto de 2026 e pressupõem
            relacionamento. Sem conta-salário e produtos, a proposta costuma vir acima disso.
          </p>
          <NumberField
            label="TR estimada (% a.a.)"
            value={s.trPct}
            onChange={(trPct) => patch({ trPct })}
            min={0}
            max={5}
            step={0.1}
            suffix={`${percent(s.trPct, 1)} a.a.`}
            slider={{ min: 0, max: 3, step: 0.1 }}
            hint="A TR corrige o saldo devedor todo mês. Zere para ver o financiamento sem correção."
          />
          <NumberField
            label="Prazo contratado (meses)"
            value={s.months}
            onChange={(months) => patch({ months })}
            min={24}
            max={420}
            step={12}
            suffix={humanMonths(s.months)}
            slider={{ min: 60, max: 420, step: 12 }}
          />
        </fieldset>

        <fieldset className="card">
          <legend>Seguros obrigatórios</legend>
          <CheckField
            label="Incluir MIP e DFI — exigidos por lei no SFH (Lei 4.380/1964). Desmarque só para ver a parcela sem eles."
            checked={s.includeInsurance}
            onChange={(includeInsurance) => patch({ includeInsurance })}
          />
          {s.includeInsurance && (
            <>
              <NumberField
                label="MIP (% a.m. sobre o saldo)"
                value={s.mipPct}
                onChange={(mipPct) => patch({ mipPct })}
                min={0}
                max={0.2}
                step={0.001}
                hint="Morte e invalidez permanente. Quanto mais novo o proponente, mais barato."
              />
              <NumberField
                label="DFI (% a.m. sobre o imóvel)"
                value={s.dfiPct}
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
            value={s.adminFee}
            onChange={(adminFee) => patch({ adminFee })}
            min={0}
            max={100}
            hint="Não é obrigatória por lei e é negociável. Zere para simular sem ela."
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
            slider={{ min: 0, max: 10000, step: 100 }}
          />
          <NumberField
            label="Aporte anual (R$)"
            value={s.extraAnnual}
            onChange={(extraAnnual) => patch({ extraAnnual })}
            min={0}
            step={1000}
            hint="Décimo terceiro, bônus, distribuição de lucros."
          />
          <Segmented<ExtraStrategy>
            label="Estratégia"
            value={s.extraStrategy}
            onChange={(extraStrategy) => patch({ extraStrategy })}
            options={[
              { value: "PRAZO", label: "Reduzir prazo" },
              { value: "PARCELA", label: "Reduzir parcela" },
            ]}
            hint="Reduzir prazo economiza mais juros. Reduzir parcela alivia o orçamento mensal."
          />
        </fieldset>

        <fieldset className="card">
          <legend>Custo de morar</legend>
          <NumberField
            label="Condomínio (R$/mês)"
            value={s.condo}
            onChange={(condo) => patch({ condo })}
            min={0}
            step={50}
          />
          <NumberField
            label="IPTU mensalizado (R$/mês)"
            value={s.iptu}
            onChange={(iptu) => patch({ iptu })}
            min={0}
            step={10}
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
            label="1ª parcela"
            amount={withExtra.firstPayment}
            format={money2}
            detail={
              s.system === "SAC"
                ? `SAC — cai todo mês (última do contrato ≈ ${money(baseline.lastPayment)})`
                : "Price — amortização e juros fixos, seguros variam"
            }
          />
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
                : `prazo contratado: ${humanMonths(s.months)}`
            }
          />
          <Tile
            label="Juros e encargos"
            amount={withExtra.totalInterest + withExtra.totalFees}
            format={money}
            detail={`juros ${money(withExtra.totalInterest)} · seguros e tarifas ${money(withExtra.totalFees)}`}
          />
          <Tile
            label="Comprometimento de renda"
            amount={commitment}
            format={(v) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`}
          >
            <span className={`pill ${commitClass}`}>
              {commitment <= 30
                ? "dentro do teto usual de 30%"
                : commitment <= 35
                  ? "no limite — bancos podem recusar"
                  : "acima do teto de 30%"}
            </span>
          </Tile>
        </div>

        <section className="block">
          <h2>Custo mensal de moradia no primeiro ano</h2>
          <p className="blurb">Tudo que sai do bolso todo mês, além da parcela.</p>
          <div className="scroll-x">
            <table>
              <tbody>
                <tr>
                  <td>Parcela do financiamento (1ª)</td>
                  <td className="n">{money2(withExtra.firstPayment)}</td>
                </tr>
                <tr className="sub">
                  <td>
                    amortização {money(fb.amortization)} · juros {money(fb.interest)}
                    {s.includeInsurance && (
                      <>
                        {" "}· MIP {money2(fb.feeOnBalance)} · DFI {money2(fb.feeOnAsset)}
                      </>
                    )}
                    {s.adminFee > 0 && <> · tarifa {money2(fb.fixedFee)}</>}
                  </td>
                  <td />
                </tr>
                <tr>
                  <td>Condomínio</td>
                  <td className="n">{money2(s.condo)}</td>
                </tr>
                <tr>
                  <td>IPTU (mensalizado)</td>
                  <td className="n">{money2(s.iptu)}</td>
                </tr>
                {s.extraMonthly > 0 && (
                  <tr>
                    <td>Amortização extra planejada</td>
                    <td className="n">{money2(s.extraMonthly)}</td>
                  </tr>
                )}
                <tr className="total">
                  <td>Total mensal</td>
                  <td className="n">{money2(monthlyHousing + s.extraMonthly)}</td>
                </tr>
                {cet !== null && (
                  <tr className="sub">
                    <td>CET aproximado do financiamento</td>
                    <td className="n">{percent(cet)} a.a.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className={`callout ${commitment <= 30 ? "ok" : ""}`}>
            {commitment > 30 ? (
              <>
                <b>Atenção à renda:</b> com renda comprovada de {money(s.income)}, a parcela máxima
                aceita fica em torno de {money(maxInstallment)}. Para aprovar: aumente a entrada,
                estenda o prazo, componha renda com um segundo proponente ou escolha um imóvel mais
                barato.
              </>
            ) : (
              <>
                <b>Renda compatível:</b> a primeira parcela cabe no teto de 30% da renda comprovada
                ({money(maxInstallment)}). Lembre que condomínio e IPTU não entram nessa conta do
                banco, mas entram no seu orçamento.
              </>
            )}
          </div>
        </section>

        <section className="block">
          <h2>Desembolso inicial detalhado</h2>
          <p className="blurb">O que você paga no ato da compra, antes da primeira parcela.</p>
          <div className="scroll-x">
            <table>
              <tbody>
                {upfrontRows.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td className="n">{money2(value)}</td>
                  </tr>
                ))}
                <tr className="total">
                  <td>Total no ato</td>
                  <td className="n">{money2(upfrontTotal)}</td>
                </tr>
                <tr className="sub">
                  <td>
                    Custos além da entrada representam{" "}
                    {(((upfrontTotal - downPayment) / s.price) * 100).toLocaleString("pt-BR", {
                      maximumFractionDigits: 1,
                    })}
                    % do valor do imóvel
                  </td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="block">
          <h2>Saldo devedor ao longo do tempo</h2>
          <p className="blurb">
            Passe o mouse ou o dedo sobre o gráfico para ver o saldo e a parcela de cada mês.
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
                  <div className="k">Total investido em extras</div>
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
                    {((baseline.totalInterest / baseline.totalPaid) * 100).toLocaleString("pt-BR", {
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
          <p className="blurb">Quanto do que você paga vira patrimônio e quanto vira juro.</p>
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
