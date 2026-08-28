/**
 * Juros compostos com aportes mensais.
 *
 * O cálculo roda mês a mês em vez de fórmula fechada, pelo mesmo motivo do
 * motor de financiamento: com o cronograma na mão dá para desenhar a curva, o
 * juro de cada ano e a tabela, sem recalcular nada três vezes.
 *
 * Convenção: o aporte entra no fim do mês, depois do rendimento — é a hipótese
 * conservadora e a que a maioria das calculadoras usa.
 */

export type RateBasis = "MENSAL" | "ANUAL";
export type TermUnit = "MESES" | "ANOS";

export interface CompoundInput {
  initial: number;
  monthlyContribution: number;
  /** Taxa na base escolhida pelo visitante. */
  ratePct: number;
  rateBasis: RateBasis;
  term: number;
  termUnit: TermUnit;
}

export interface CompoundMonth {
  month: number;
  /** Saldo no fim do mês. */
  balance: number;
  /** Juro creditado no mês. */
  interest: number;
  contribution: number;
  /** Soma de tudo que saiu do bolso até aqui, incluindo o valor inicial. */
  invested: number;
  /** Soma dos juros creditados até aqui. */
  accruedInterest: number;
}

export interface CompoundYear {
  year: number;
  contributed: number;
  interest: number;
  invested: number;
  accruedInterest: number;
  balance: number;
}

export interface CompoundResult {
  months: number;
  monthlyRate: number;
  finalBalance: number;
  totalInvested: number;
  totalInterest: number;
  /** Juro creditado no último mês: o "salário" que o patrimônio já paga. */
  lastMonthInterest: number;
  schedule: CompoundMonth[];
}

const MAX_MONTHS = 1200;

export const monthsFromTerm = (term: number, unit: TermUnit): number => {
  const raw = unit === "ANOS" ? term * 12 : term;
  return Math.min(Math.max(Math.round(raw), 1), MAX_MONTHS);
};

/** Arredonda a saída de potência: Node e navegador divergem no último bit. */
const stable = (value: number): number => Math.round(value * 1e12) / 1e12;

/** Converte a taxa informada para a base mensal efetiva. */
export const toMonthlyRate = (ratePct: number, basis: RateBasis): number => {
  if (basis === "MENSAL") return ratePct / 100;
  return stable(Math.pow(1 + ratePct / 100, 1 / 12) - 1);
};

export const toAnnualRate = (ratePct: number, basis: RateBasis): number => {
  if (basis === "ANUAL") return ratePct / 100;
  return stable(Math.pow(1 + ratePct / 100, 12) - 1);
};

export function simulateCompound(input: CompoundInput): CompoundResult {
  const months = monthsFromTerm(input.term, input.termUnit);
  const monthlyRate = toMonthlyRate(input.ratePct, input.rateBasis);
  const initial = Math.max(input.initial, 0);
  const contribution = Math.max(input.monthlyContribution, 0);

  const schedule: CompoundMonth[] = [
    {
      month: 0,
      balance: initial,
      interest: 0,
      contribution: 0,
      invested: initial,
      accruedInterest: 0,
    },
  ];

  let balance = initial;
  let invested = initial;
  let accruedInterest = 0;
  let lastMonthInterest = 0;

  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate;
    balance += interest + contribution;
    invested += contribution;
    accruedInterest += interest;
    lastMonthInterest = interest;
    schedule.push({ month, balance, interest, contribution, invested, accruedInterest });
  }

  return {
    months,
    monthlyRate,
    finalBalance: balance,
    totalInvested: invested,
    totalInterest: accruedInterest,
    lastMonthInterest,
    schedule,
  };
}

/** Agrupa o cronograma em linhas anuais para a tabela e o gráfico de barras. */
export function groupCompoundByYear(schedule: CompoundMonth[]): CompoundYear[] {
  const years = new Map<number, CompoundYear>();

  for (let index = 1; index < schedule.length; index += 1) {
    const row = schedule[index];
    const year = Math.ceil(row.month / 12);
    const accumulated = years.get(year) ?? {
      year,
      contributed: 0,
      interest: 0,
      invested: 0,
      accruedInterest: 0,
      balance: 0,
    };
    accumulated.contributed += row.contribution;
    accumulated.interest += row.interest;
    accumulated.invested = row.invested;
    accumulated.accruedInterest = row.accruedInterest;
    accumulated.balance = row.balance;
    years.set(year, accumulated);
  }

  return Array.from(years.values());
}

/** Em quantos meses os juros acumulados passam do total investido. */
export function crossoverMonth(schedule: CompoundMonth[]): number | null {
  const found = schedule.find((row) => row.month > 0 && row.accruedInterest >= row.invested);
  return found ? found.month : null;
}
