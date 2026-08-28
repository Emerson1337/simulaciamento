/**
 * Painel de taxas do mercado — o único arquivo a mexer quando a Selic muda.
 *
 * Quase tudo aqui deriva da Selic: a poupança segue regra legal, o CDI a
 * acompanha de perto, e as taxas de crédito andam num spread mais ou menos
 * estável em relação a ela. Trocar `selicAnnualPct` já reposiciona o simulador
 * inteiro; os spreads existem para você ajustar caso o mercado se descole.
 *
 * Checklist de atualização:
 *   1. `selicAnnualPct` — decisão do Copom, em % ao ano.
 *   2. `trAnnualPct` — TR acumulada projetada, se ela voltar a se mover.
 *   3. `PROPERTY_BANKS` e `VEHICLE_BANKS` — mínimos anunciados por banco.
 *   4. `reviewedAt` — o mês que aparece nos avisos da interface.
 */

const round = (value: number, digits = 2): number => {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
};

/** Mês da última revisão, exibido junto de toda taxa de referência. */
export const reviewedAt = "agosto de 2026";

/** Meta Selic definida pelo Copom, em % ao ano. */
export const selicAnnualPct = 14;

/** TR projetada, que corrige o saldo devedor no SFH. */
export const trAnnualPct = 1;

/**
 * Distância entre a Selic e a taxa de partida de cada crédito, em pontos.
 *
 * O imobiliário do SFH é negativo porque é financiado por poupança e FGTS, cujo
 * custo é tabelado — ele não acompanha a Selic para cima. O de veículo é
 * positivo e largo: garantia que desvaloriza, prazo curto e inadimplência alta.
 */
const PROPERTY_SPREAD_PP = -2.1;
const VEHICLE_SPREAD_PP = 11;

/** Regra legal da poupança: 0,5% ao mês + TR enquanto a Selic passa de 8,5%. */
const SAVINGS_SELIC_TRIGGER = 8.5;
const SAVINGS_MONTHLY_PCT = 0.5;
const SAVINGS_SELIC_SHARE = 0.7;

const savingsWithTrigger = round((Math.pow(1 + SAVINGS_MONTHLY_PCT / 100, 12) - 1) * 100 + trAnnualPct);
const savingsBelowTrigger = round(selicAnnualPct * SAVINGS_SELIC_SHARE);

export const savingsAnnualPct =
  selicAnnualPct > SAVINGS_SELIC_TRIGGER ? savingsWithTrigger : savingsBelowTrigger;

/** O CDI roda alguns centésimos abaixo da Selic. */
export const cdiAnnualPct = round(selicAnnualPct - 0.1);

/** Média histórica de longo prazo da bolsa brasileira, para comparação. */
export const equityHistoricAnnualPct = 12;

export const propertyBaseAnnualPct = round(selicAnnualPct + PROPERTY_SPREAD_PP);
export const vehicleBaseAnnualPct = round(selicAnnualPct + VEHICLE_SPREAD_PP);

/**
 * Limites do motor de sugestão: nenhum perfil sai abaixo do piso nem acima do
 * teto, por bom que seja o histórico. São observados no mercado, não derivados.
 */
export const PROPERTY_RATE_RANGE = { floorPct: 9.8, ceilingPct: 16 } as const;
export const VEHICLE_RATE_RANGE = { floorPct: 13.5, ceilingPct: 60 } as const;

/** Mínimos anunciados de crédito imobiliário, em % ao ano + TR. */
export const PROPERTY_BANKS = [
  { bank: "Caixa", annualPct: 10.26, note: "menor taxa do mercado, exige relacionamento" },
  { bank: "Banco do Brasil", annualPct: 11.6 },
  { bank: "Santander", annualPct: 11.69 },
  { bank: "Itaú", annualPct: 11.7 },
  { bank: "Bradesco", annualPct: 11.7 },
] as const;

/** Taxas de veículo em % ao mês, que é como o mercado as cota. */
export const VEHICLE_BANKS = [
  { bank: "Caixa", monthlyPct: 1.11 },
  { bank: "Banco Inter", monthlyPct: 1.73 },
  { bank: "Bradesco", monthlyPct: 1.8 },
  { bank: "Média do mercado (BC)", monthlyPct: 1.9, note: "média de pessoas físicas" },
  { bank: "Santander", monthlyPct: 2.11 },
] as const;

/** Referências de investimento da calculadora de juros compostos. */
export const INVESTMENT_BENCHMARKS = [
  { label: "Poupança", annualPct: savingsAnnualPct },
  { label: "Selic", annualPct: selicAnnualPct },
  { label: "CDI", annualPct: cdiAnnualPct },
  { label: "Bolsa (histórico)", annualPct: equityHistoricAnnualPct },
];
