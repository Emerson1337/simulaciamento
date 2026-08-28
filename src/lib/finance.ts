/**
 * Motor de simulação de financiamento (SAC e Price).
 *
 * Usado tanto pelo simulador de imóvel quanto pelo de veículo. A diferença entre
 * os dois está apenas nos parâmetros: imóvel costuma ter correção por TR e
 * seguros calculados sobre o saldo devedor; veículo tem taxa mensal maior,
 * prazo curto e nenhuma correção monetária.
 */

export type AmortizationSystem = "SAC" | "PRICE";
export type ExtraStrategy = "PRAZO" | "PARCELA";

/** De onde vem a taxa: a nominal da conversa, o CET do contrato, ou as duas. */
export type RateSource = "NOMINAL" | "CET" | "AUDITORIA";

export const RATE_SOURCE_OPTIONS = [
  { value: "NOMINAL", label: "Nominal" },
  { value: "CET", label: "CET" },
  { value: "AUDITORIA", label: "Conferir" },
] as const satisfies readonly { value: RateSource; label: string }[];

export interface LoanInput {
  /** Valor financiado (principal), em reais. */
  principal: number;
  /** Juros nominais em % ao ano. */
  annualRatePct: number;
  /** Correção monetária do saldo em % ao ano (TR no imóvel; 0 em veículo). */
  indexationPct: number;
  /** Prazo contratado, em meses. */
  months: number;
  system: AmortizationSystem;
  /** Taxa mensal em % sobre o saldo devedor (ex.: MIP). */
  feeOnBalancePct: number;
  /** Taxa mensal em % sobre o valor do bem (ex.: DFI). */
  feeOnAssetPct: number;
  /** Valor do bem, base para `feeOnAssetPct`. */
  assetValue: number;
  /** Tarifa fixa mensal, em reais (ex.: tarifa de administração de contrato). */
  fixedMonthlyFee: number;
  /** Amortização extra mensal, em reais. */
  extraMonthly: number;
  /** Aporte extra a cada 12 meses, em reais. */
  extraAnnual: number;
  /** Reduzir prazo (mantém a parcela) ou reduzir parcela (mantém o prazo). */
  extraStrategy: ExtraStrategy;
}

export interface Installment {
  month: number;
  balance: number;
  payment: number;
  interest: number;
  amortization: number;
  fees: number;
  extra: number;
}

export interface Simulation {
  principal: number;
  /** Número de meses até a quitação real (pode ser menor que o contratado). */
  months: number;
  firstPayment: number;
  lastPayment: number;
  firstBreakdown: {
    amortization: number;
    interest: number;
    feeOnBalance: number;
    feeOnAsset: number;
    fixedFee: number;
  };
  totalInterest: number;
  totalFees: number;
  totalExtra: number;
  totalPaid: number;
  schedule: Installment[];
}

/**
 * Soma, subtração, multiplicação e divisão em IEEE 754 dão o mesmo resultado em
 * qualquer motor; `Math.pow` não — Node e o navegador podem divergir no último
 * bit. Como a página é renderizada no servidor e hidratada no cliente, essa
 * divergência vazava para o HTML e o React reclamava de hidratação. Toda saída
 * de potência passa por aqui, e o resto da conta fica determinístico.
 */
const stableRate = (value: number): number => Math.round(value * 1e12) / 1e12;

/** Dinheiro é contado em centavos: banco nenhum cobra fração de centavo. */
export const toCents = (value: number): number => Math.round(value * 100) / 100;

/** Converte uma taxa anual efetiva em taxa mensal equivalente. */
export const monthlyRate = (annualPct: number): number =>
  stableRate(Math.pow(1 + annualPct / 100, 1 / 12) - 1);

/** Converte uma taxa mensal em taxa anual efetiva. */
export const annualRate = (monthly: number): number =>
  stableRate((Math.pow(1 + monthly, 12) - 1) * 100);

/** Parcela da Tabela Price para um principal, taxa mensal e prazo. */
export function pricePayment(principal: number, i: number, n: number): number {
  if (n <= 0) return 0;
  if (i <= 0) return toCents(principal / n);
  return toCents((principal * i) / (1 - Math.pow(1 + i, -n)));
}

/** Trava de segurança: nenhuma simulação passa disso, mesmo com entrada absurda. */
const MAX_MONTHS = 1200;

/**
 * Roda a amortização mês a mês.
 *
 * `withExtra = false` devolve o cenário contratual puro, útil como linha de base
 * para comparar contra o cenário com amortizações extras.
 */
export function simulate(input: LoanInput, withExtra: boolean): Simulation {
  const {
    principal,
    annualRatePct,
    indexationPct,
    months: n,
    system,
    feeOnBalancePct,
    feeOnAssetPct,
    assetValue,
    fixedMonthlyFee,
    extraMonthly,
    extraAnnual,
    extraStrategy,
  } = input;

  const i = monthlyRate(annualRatePct);
  const idx = monthlyRate(indexationPct);
  const assetFee = (assetValue * feeOnAssetPct) / 100;

  // Referências fixas para a estratégia "reduzir prazo": a prestação continua a
  // mesma do contrato original, então o extra encurta o financiamento.
  const fixedSacAmortization = principal / Math.max(n, 1);
  const originalPricePayment = pricePayment(principal, i, n);

  let balance = principal;
  let month = 0;
  let totalInterest = 0;
  let totalFees = 0;
  let totalExtra = 0;
  let totalPaid = 0;
  let firstPayment = 0;
  let lastPayment = 0;
  let firstBreakdown: Simulation["firstBreakdown"] = {
    amortization: 0,
    interest: 0,
    feeOnBalance: 0,
    feeOnAsset: 0,
    fixedFee: 0,
  };

  const schedule: Installment[] = [
    { month: 0, balance: principal, payment: 0, interest: 0, amortization: 0, fees: 0, extra: 0 },
  ];

  while (balance > 0.5 && month < MAX_MONTHS) {
    month += 1;

    // 1. Correção monetária do saldo (TR). Zero em financiamento de veículo.
    balance *= 1 + idx;

    // 2. Juros do mês sobre o saldo corrigido.
    const interest = balance * i;

    // 3. Amortização conforme o sistema escolhido.
    const remaining = Math.max(n - month + 1, 1);
    let amortization: number;
    if (system === "SAC") {
      amortization =
        withExtra && extraStrategy === "PRAZO" ? fixedSacAmortization : balance / remaining;
    } else {
      const payment =
        withExtra && extraStrategy === "PRAZO"
          ? originalPricePayment
          : pricePayment(balance, i, remaining);
      amortization = payment - interest;
    }
    amortization = Math.min(Math.max(amortization, 0), balance);

    // 4. Encargos do mês.
    const balanceFee = (balance * feeOnBalancePct) / 100;
    const fees = balanceFee + assetFee + fixedMonthlyFee;
    const payment = amortization + interest + fees;

    balance -= amortization;

    // 5. Amortização extra, aplicada depois da parcela regular.
    let extra = 0;
    if (withExtra) {
      extra = extraMonthly + (month % 12 === 0 ? extraAnnual : 0);
      extra = Math.min(extra, balance);
      balance -= extra;
    }

    totalInterest += interest;
    totalFees += fees;
    totalExtra += extra;
    totalPaid += payment + extra;
    lastPayment = payment;

    if (month === 1) {
      firstPayment = payment;
      firstBreakdown = {
        amortization,
        interest,
        feeOnBalance: balanceFee,
        feeOnAsset: assetFee,
        fixedFee: fixedMonthlyFee,
      };
    }

    schedule.push({ month, balance, payment, interest, amortization, fees, extra });
  }

  return {
    principal,
    months: month,
    firstPayment,
    lastPayment,
    firstBreakdown,
    totalInterest,
    totalFees,
    totalExtra,
    totalPaid,
    schedule,
  };
}

/**
 * Taxa interna de retorno mensal de um fluxo de crédito.
 *
 * `netReceived` é o que o cliente de fato recebeu: o principal menos todas as
 * tarifas do banco, tanto as pagas à vista quanto as embutidas no financiado —
 * esse dinheiro nunca passou pela mão dele. `payments` são as parcelas cheias,
 * já com juros, seguros e tarifas mensais.
 */
export function internalMonthlyRate(netReceived: number, payments: number[]): number | null {
  if (netReceived <= 0 || payments.length === 0) return null;

  const presentValue = (rate: number): number =>
    payments.reduce((sum, payment, index) => sum + payment / Math.pow(1 + rate, index + 1), 0);
  const npv = (rate: number): number => presentValue(rate) - netReceived;

  if (npv(0) < 0) return null;
  if (npv(0) === 0) return 0;

  let low = 0;
  let high = 0.5; // 50% ao mês cobre até financiamento de veículo muito caro
  if (npv(high) > 0) return null;

  for (let iteration = 0; iteration < 80; iteration += 1) {
    const middle = (low + high) / 2;
    if (npv(middle) > 0) low = middle;
    else high = middle;
  }
  return stableRate((low + high) / 2);
}

const paymentsOf = (sim: Simulation): number[] =>
  sim.schedule.slice(1).map((row) => row.payment + row.extra);

/**
 * CET (Custo Efetivo Total), em % ao ano.
 *
 * É a métrica que o Banco Central exige que os bancos informem, e a única forma
 * honesta de comparar propostas: reduz juros, seguros, tarifas e tributos a uma
 * única taxa sobre o dinheiro que o cliente realmente recebeu.
 *
 * Passe o cenário contratual, sem amortizações extras — aporte voluntário muda a
 * TIR do fluxo e o número deixa de ser comparável com o do contrato.
 */
export function effectiveAnnualCost(sim: Simulation, bankFees: number): number | null {
  const monthly = internalMonthlyRate(sim.principal - bankFees, paymentsOf(sim));
  return monthly === null ? null : annualRate(monthly);
}

/**
 * Taxa nominal que produz um CET conhecido.
 *
 * Serve para quem já tem o contrato na mão: o CET está lá, a taxa nominal
 * nem sempre. Como o CET cresce junto com a taxa nominal, uma bisseção acha a
 * taxa que fecha a conta com os custos informados.
 */
export function solveNominalRate(
  targetAnnualCetPct: number,
  cetForRate: (annualRatePct: number) => number | null,
): number | null {
  const CEILING = 200;
  const floorCet = cetForRate(0);
  const ceilingCet = cetForRate(CEILING);
  if (floorCet === null || ceilingCet === null) return null;
  if (targetAnnualCetPct < floorCet || targetAnnualCetPct > ceilingCet) return null;

  let low = 0;
  let high = CEILING;
  for (let iteration = 0; iteration < 40; iteration += 1) {
    const middle = (low + high) / 2;
    const cet = cetForRate(middle);
    if (cet === null) return null;
    if (cet < targetAnnualCetPct) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * Custo que a proposta não declarou, em reais de hoje.
 *
 * Com a taxa nominal e as tarifas conhecidas, o CET do contrato deveria fechar.
 * Quando o contrato mostra um CET maior, a diferença é dinheiro cobrado que não
 * apareceu na conversa — seguro prestamista, avaliação do bem, registro. O valor
 * é a distância entre o que o cliente recebeu e o valor presente das parcelas
 * descontadas pelo CET do contrato.
 */
export function undisclosedCost(
  sim: Simulation,
  contractAnnualCetPct: number,
  netReceived: number,
): number | null {
  if (netReceived <= 0 || contractAnnualCetPct <= 0) return null;
  const monthly = monthlyRate(contractAnnualCetPct);
  const presentValue = paymentsOf(sim).reduce(
    (sum, payment, index) => sum + payment / Math.pow(1 + monthly, index + 1),
    0,
  );
  return netReceived - presentValue;
}

/**
 * IOF de crédito para pessoa física (Decreto 6.306/2007).
 * Alíquota adicional fixa de 0,38% + 0,0082% ao dia, limitada a 365 dias.
 */
export function iofCredito(principal: number, months: number): number {
  const days = Math.min(months * 30, 365);
  return principal * (0.0038 + 0.000082 * days);
}

export interface AmortizationYear {
  year: number;
  paid: number;
  interest: number;
  amortized: number;
  extra: number;
  endingBalance: number;
}

/** Agrupa o cronograma mensal em linhas anuais para exibição em tabela. */
export function groupByYear(schedule: Installment[]): AmortizationYear[] {
  const years = new Map<number, AmortizationYear>();
  for (let k = 1; k < schedule.length; k += 1) {
    const row = schedule[k];
    const y = Math.ceil(row.month / 12);
    const acc = years.get(y) ?? {
      year: y,
      paid: 0,
      interest: 0,
      amortized: 0,
      extra: 0,
      endingBalance: 0,
    };
    acc.paid += row.payment + row.extra;
    acc.interest += row.interest;
    acc.amortized += row.amortization;
    acc.extra += row.extra;
    acc.endingBalance = row.balance;
    years.set(y, acc);
  }
  return Array.from(years.values());
}
