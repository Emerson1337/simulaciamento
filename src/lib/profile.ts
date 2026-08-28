/**
 * Perfil pessoal do visitante.
 *
 * É a única fonte dos dados de pessoa: os dois simuladores leem daqui, a gaveta
 * e a página /perfil escrevem. Quem nunca preencheu nada recebe o perfil médio
 * abaixo, para a primeira tela já mostrar números plausíveis.
 */

import { STATE_OPTIONS, isStateCode } from "./costs";

export type IncomeType = "CLT" | "SERVIDOR" | "PJ" | "AUTONOMO" | "APOSENTADO";
export type ScoreBand = "ATE_500" | "501_700" | "701_850" | "851_1000";
export type Relationship = "NENHUM" | "CONTA" | "COMPLETO";

export interface Option<T extends string> {
  value: T;
  label: string;
}

export interface Profile {
  name: string;
  age: number;
  /** Sigla do estado: define IPVA, licenciamento, ITBI e IPTU de referência. */
  state: string;
  monthlyIncome: number;
  coApplicantIncome: number;
  incomeType: IncomeType;
  scoreBand: ScoreBand;
  relationship: Relationship;
  cleanRecord: boolean;
  fgtsBalance: number;
  savings: number;
}

export const DEFAULT_PROFILE: Profile = {
  name: "",
  age: 35,
  state: "CE",
  monthlyIncome: 9000,
  coApplicantIncome: 0,
  incomeType: "CLT",
  scoreBand: "701_850",
  relationship: "CONTA",
  cleanRecord: true,
  fgtsBalance: 25000,
  savings: 60000,
};

export const INCOME_TYPE_OPTIONS = [
  { value: "CLT", label: "CLT (carteira assinada)" },
  { value: "SERVIDOR", label: "Servidor público" },
  { value: "PJ", label: "Sócio de empresa (PJ)" },
  { value: "AUTONOMO", label: "Autônomo ou profissional liberal" },
  { value: "APOSENTADO", label: "Aposentado ou pensionista" },
] as const satisfies readonly Option<IncomeType>[];

export const SCORE_BAND_OPTIONS = [
  { value: "851_1000", label: "851 a 1000 — excelente" },
  { value: "701_850", label: "701 a 850 — bom" },
  { value: "501_700", label: "501 a 700 — regular" },
  { value: "ATE_500", label: "Até 500 — baixo" },
] as const satisfies readonly Option<ScoreBand>[];

export const STATE_SELECT_OPTIONS = STATE_OPTIONS;

export const RELATIONSHIP_OPTIONS = [
  { value: "NENHUM", label: "Nenhum — sou cliente novo" },
  { value: "CONTA", label: "Tenho conta corrente" },
  { value: "COMPLETO", label: "Conta-salário e produtos contratados" },
] as const satisfies readonly Option<Relationship>[];

export function labelOf<T extends string>(options: readonly Option<T>[], value: T): string {
  const found = options.find((option) => option.value === value);
  return found ? found.label : value;
}

export const householdIncome = (profile: Profile): number =>
  profile.monthlyIncome + profile.coApplicantIncome;

const INCOME_TYPES: string[] = INCOME_TYPE_OPTIONS.map((option) => option.value);
const SCORE_BANDS: string[] = SCORE_BAND_OPTIONS.map((option) => option.value);
const RELATIONSHIPS: string[] = RELATIONSHIP_OPTIONS.map((option) => option.value);

function isIncomeType(value: unknown): value is IncomeType {
  return typeof value === "string" && INCOME_TYPES.includes(value);
}

function isScoreBand(value: unknown): value is ScoreBand {
  return typeof value === "string" && SCORE_BANDS.includes(value);
}

function isRelationship(value: unknown): value is Relationship {
  return typeof value === "string" && RELATIONSHIPS.includes(value);
}

function readRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const entries = Object.entries(value);
  return Object.fromEntries(entries);
}

function readNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(Math.max(value, min), max);
}

/** Aceita qualquer coisa vinda do localStorage e devolve um perfil válido. */
export function parseProfile(raw: unknown): Profile {
  const stored = readRecord(raw);
  const name = typeof stored.name === "string" ? stored.name.slice(0, 60) : DEFAULT_PROFILE.name;

  return {
    name,
    state: isStateCode(stored.state) ? stored.state : DEFAULT_PROFILE.state,
    age: Math.round(readNumber(stored.age, DEFAULT_PROFILE.age, 18, 90)),
    monthlyIncome: readNumber(stored.monthlyIncome, DEFAULT_PROFILE.monthlyIncome, 0, 10_000_000),
    coApplicantIncome: readNumber(stored.coApplicantIncome, DEFAULT_PROFILE.coApplicantIncome, 0, 10_000_000),
    incomeType: isIncomeType(stored.incomeType) ? stored.incomeType : DEFAULT_PROFILE.incomeType,
    scoreBand: isScoreBand(stored.scoreBand) ? stored.scoreBand : DEFAULT_PROFILE.scoreBand,
    relationship: isRelationship(stored.relationship)
      ? stored.relationship
      : DEFAULT_PROFILE.relationship,
    cleanRecord:
      typeof stored.cleanRecord === "boolean" ? stored.cleanRecord : DEFAULT_PROFILE.cleanRecord,
    fgtsBalance: readNumber(stored.fgtsBalance, DEFAULT_PROFILE.fgtsBalance, 0, 10_000_000),
    savings: readNumber(stored.savings, DEFAULT_PROFILE.savings, 0, 100_000_000),
  };
}
