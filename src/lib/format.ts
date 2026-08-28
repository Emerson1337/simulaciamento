const brl0 = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const brl2 = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Reais arredondados — para totais grandes, onde centavos são ruído. */
export const money = (value: number): string => brl0.format(Math.round(value));

/** Reais com centavos — para parcelas, onde o valor exato importa. */
export const money2 = (value: number): string => brl2.format(value);

export const percent = (value: number, digits = 2): string =>
  `${value.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;

export const compact = (value: number): string =>
  value >= 1000 ? `${Math.round(value / 1000)}k` : String(Math.round(value));

/** "137" → "11 anos e 5 meses" */
export function humanMonths(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} ${rest === 1 ? "mês" : "meses"}`;
  const y = `${years} ${years === 1 ? "ano" : "anos"}`;
  if (rest === 0) return y;
  return `${y} e ${rest} ${rest === 1 ? "mês" : "meses"}`;
}

/** Arredonda a saída de potência: Node e navegador divergem no último bit. */
const stable = (value: number): number => Math.round(value * 1e12) / 1e12;

/** Converte % ao mês em % ao ano, para exibir taxas de veículo nas duas bases. */
export const monthlyToAnnual = (monthlyPct: number): number =>
  stable((Math.pow(1 + monthlyPct / 100, 12) - 1) * 100);

export const annualToMonthly = (annualPct: number): number =>
  stable((Math.pow(1 + annualPct / 100, 1 / 12) - 1) * 100);
