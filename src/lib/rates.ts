/**
 * Sugestão de taxa a partir do perfil do usuário.
 *
 * Não existe API pública que devolva "a sua taxa" — cada banco roda um motor de
 * crédito fechado. O que dá para fazer com honestidade é partir das taxas de
 * mercado publicadas e aplicar os ajustes que os bancos declaram usar: score,
 * relacionamento, percentual de entrada (LTV), tipo de renda e prazo.
 *
 * Cada ajuste é devolvido junto com a taxa, para a interface poder mostrar de
 * onde veio o número em vez de cuspir um valor mágico.
 */

export type AssetKind = "IMOVEL" | "CARRO";
export type IncomeType = "CLT" | "PJ" | "AUTONOMO" | "SERVIDOR" | "APOSENTADO";
export type ScoreBand = "ATE_500" | "501_700" | "701_850" | "851_1000";
export type Relationship = "NENHUM" | "CONTA" | "COMPLETO";
export type VehicleCondition = "ZERO_KM" | "SEMINOVO" | "USADO";

export interface Profile {
  age: number;
  monthlyIncome: number;
  incomeType: IncomeType;
  scoreBand: ScoreBand;
  relationship: Relationship;
  cleanRecord: boolean;
  /** Percentual de entrada sobre o valor do bem. */
  downPaymentPct: number;
  /** Prazo pretendido, em meses. */
  months: number;
  /** Só se aplica a veículo. */
  vehicleCondition?: VehicleCondition;
}

export interface RateAdjustment {
  label: string;
  /** Pontos percentuais somados à taxa anual. Negativo = desconto. */
  deltaPp: number;
  reason: string;
}

export interface RateSuggestion {
  /** Taxa anual sugerida, em % a.a. */
  annualRatePct: number;
  baseRatePct: number;
  adjustments: RateAdjustment[];
  floorPct: number;
  ceilingPct: number;
  /** Prazo máximo aceito pelos bancos considerando a idade do proponente. */
  maxMonths: number;
  warnings: string[];
}

/**
 * Taxas de referência de mercado (agosto/2026).
 * São os mínimos anunciados — quem não tem relacionamento raramente os obtém.
 */
export const PROPERTY_BANK_RATES = [
  { bank: "Caixa", annualPct: 10.26, note: "menor taxa do mercado, exige relacionamento" },
  { bank: "Banco do Brasil", annualPct: 11.6 },
  { bank: "Santander", annualPct: 11.69 },
  { bank: "Itaú", annualPct: 11.7 },
  { bank: "Bradesco", annualPct: 11.7 },
] as const;

/** Taxas de veículo em % ao mês, convertidas para % ao ano na interface. */
export const VEHICLE_BANK_RATES = [
  { bank: "Caixa", monthlyPct: 1.11 },
  { bank: "Banco Inter", monthlyPct: 1.73 },
  { bank: "Bradesco", monthlyPct: 1.8 },
  { bank: "Média do mercado (BC)", monthlyPct: 1.9, note: "média de pessoas físicas" },
  { bank: "Santander", monthlyPct: 2.11 },
] as const;

const PROPERTY_BASE = 11.9;
const PROPERTY_FLOOR = 9.8;
const PROPERTY_CEILING = 16.0;

const VEHICLE_BASE = 25.0; // ≈ 1,88% a.m.
const VEHICLE_FLOOR = 13.5; // ≈ 1,06% a.m.
const VEHICLE_CEILING = 60.0; // ≈ 4,0% a.m., a média do BC para perfis ruins

/** Idade máxima ao fim do contrato aceita pelo SFH: 80 anos e 6 meses. */
const MAX_AGE_AT_END = 80.5;

const SCORE_LABEL: Record<ScoreBand, string> = {
  ATE_500: "Score até 500",
  "501_700": "Score 501–700",
  "701_850": "Score 701–850",
  "851_1000": "Score 851–1000",
};

const INCOME_LABEL: Record<IncomeType, string> = {
  CLT: "Renda CLT",
  PJ: "Renda de sócio (PJ)",
  AUTONOMO: "Renda autônoma",
  SERVIDOR: "Servidor público",
  APOSENTADO: "Aposentado ou pensionista",
};

const RELATIONSHIP_LABEL: Record<Relationship, string> = {
  NENHUM: "Sem relacionamento bancário",
  CONTA: "Conta corrente no banco",
  COMPLETO: "Conta-salário, débito automático e produtos",
};

export function suggestRate(kind: AssetKind, profile: Profile): RateSuggestion {
  const isProperty = kind === "IMOVEL";
  const base = isProperty ? PROPERTY_BASE : VEHICLE_BASE;
  const floor = isProperty ? PROPERTY_FLOOR : VEHICLE_FLOOR;
  const ceiling = isProperty ? PROPERTY_CEILING : VEHICLE_CEILING;
  const scale = isProperty ? 1 : 2.6; // crédito de veículo é muito mais sensível ao risco

  const adjustments: RateAdjustment[] = [];
  const warnings: string[] = [];

  // --- Score de crédito ---
  const scoreDelta: Record<ScoreBand, number> = {
    ATE_500: 2.0,
    "501_700": 0.8,
    "701_850": 0.1,
    "851_1000": -0.25,
  };
  adjustments.push({
    label: SCORE_LABEL[profile.scoreBand],
    deltaPp: scoreDelta[profile.scoreBand] * scale,
    reason:
      profile.scoreBand === "851_1000"
        ? "Score alto reduz o risco percebido e abre espaço para negociar."
        : profile.scoreBand === "ATE_500"
          ? "Score baixo é o fator que mais encarece — ou inviabiliza — o crédito."
          : "O score entra no motor de crédito junto com renda e histórico.",
  });

  // --- Relacionamento com o banco ---
  const relDelta: Record<Relationship, number> = {
    NENHUM: 0.35,
    CONTA: 0,
    COMPLETO: -0.7,
  };
  adjustments.push({
    label: RELATIONSHIP_LABEL[profile.relationship],
    deltaPp: relDelta[profile.relationship] * (isProperty ? 1 : 1.5),
    reason:
      profile.relationship === "COMPLETO"
        ? "É o desconto mais fácil de conquistar: portabilidade de salário e débito automático."
        : "As taxas anunciadas pressupõem relacionamento; sem ele, a proposta vem acima do piso.",
  });

  // --- Entrada (LTV) ---
  const down = profile.downPaymentPct;
  let ltvDelta: number;
  let ltvReason: string;
  if (down >= 50) {
    ltvDelta = -0.45;
    ltvReason = "Entrada alta derruba o risco: o banco empresta bem menos que o valor da garantia.";
  } else if (down >= 30) {
    ltvDelta = -0.2;
    ltvReason = "Entrada acima de 30% já melhora a proposta na maioria dos bancos.";
  } else if (down >= 20) {
    ltvDelta = 0;
    ltvReason = "Entrada na faixa padrão exigida.";
  } else {
    ltvDelta = 0.35;
    ltvReason = "Entrada baixa aumenta o valor financiado e o risco da operação.";
  }
  adjustments.push({
    label: `Entrada de ${down.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}%`,
    deltaPp: ltvDelta * scale,
    reason: ltvReason,
  });

  // --- Tipo de renda ---
  const incomeDelta: Record<IncomeType, number> = {
    CLT: -0.15,
    SERVIDOR: -0.25,
    PJ: 0.2,
    AUTONOMO: 0.35,
    APOSENTADO: -0.1,
  };
  adjustments.push({
    label: INCOME_LABEL[profile.incomeType],
    deltaPp: incomeDelta[profile.incomeType] * (isProperty ? 1 : 1.4),
    reason:
      profile.incomeType === "PJ" || profile.incomeType === "AUTONOMO"
        ? "Renda variável exige mais documentação (DRE, Decore, extratos) e costuma sair um pouco mais cara."
        : "Renda estável e comprovável é o cenário mais barato para o banco.",
  });

  // --- Prazo ---
  const longTerm = isProperty ? profile.months > 300 : profile.months > 48;
  if (longTerm) {
    adjustments.push({
      label: `Prazo de ${profile.months} meses`,
      deltaPp: (isProperty ? 0.15 : 0.9) * 1,
      reason: "Prazos longos concentram mais risco de inadimplência e saem mais caros.",
    });
  }

  // --- Condição do veículo ---
  if (!isProperty && profile.vehicleCondition) {
    const condDelta: Record<VehicleCondition, number> = {
      ZERO_KM: -2.5,
      SEMINOVO: 0,
      USADO: 4.0,
    };
    const condLabel: Record<VehicleCondition, string> = {
      ZERO_KM: "Veículo 0 km",
      SEMINOVO: "Seminovo (até 3 anos)",
      USADO: "Usado (acima de 3 anos)",
    };
    adjustments.push({
      label: condLabel[profile.vehicleCondition],
      deltaPp: condDelta[profile.vehicleCondition],
      reason:
        profile.vehicleCondition === "ZERO_KM"
          ? "Carro novo vale mais como garantia e costuma ter taxa promocional da montadora."
          : profile.vehicleCondition === "USADO"
            ? "Carro usado desvaloriza rápido e vale menos como garantia — a taxa sobe bastante."
            : "Seminovo fica no meio do caminho entre 0 km e usado.",
    });
  }

  // --- Restrição cadastral ---
  if (!profile.cleanRecord) {
    adjustments.push({
      label: "Restrição no CPF",
      deltaPp: 3.0 * scale,
      reason: "Com restrição ativa a maioria dos bancos nem chega a propor taxa.",
    });
    warnings.push(
      "Com restrição no CPF, o financiamento normalmente é negado. Regularize antes de dar entrada no processo.",
    );
  }

  const raw = base + adjustments.reduce((sum, a) => sum + a.deltaPp, 0);
  const annualRatePct = Math.min(Math.max(raw, floor), ceiling);

  // --- Prazo máximo pela idade ---
  const maxByAge = Math.floor((MAX_AGE_AT_END - profile.age) * 12);
  const hardCap = isProperty ? 420 : 60;
  const maxMonths = Math.max(Math.min(maxByAge, hardCap), 12);
  if (profile.months > maxMonths) {
    warnings.push(
      `O prazo de ${profile.months} meses ultrapassa o limite para a sua idade. Com ${profile.age} anos, o teto fica em ${maxMonths} meses.`,
    );
  }

  // --- Comprometimento de renda ---
  if (profile.monthlyIncome > 0) {
    warnings.push(
      `Os bancos limitam a parcela a cerca de 30% da renda comprovada: ${(profile.monthlyIncome * 0.3).toLocaleString(
        "pt-BR",
        { style: "currency", currency: "BRL", maximumFractionDigits: 0 },
      )} no seu caso.`,
    );
  }

  return {
    annualRatePct,
    baseRatePct: base,
    adjustments,
    floorPct: floor,
    ceilingPct: ceiling,
    maxMonths,
    warnings,
  };
}
