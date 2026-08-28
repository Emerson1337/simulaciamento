/**
 * Impostos, taxas e custos de referência — tudo editável na interface.
 *
 * São padrões de partida, não regras fixas: alíquotas mudam por município e por
 * estado, e emolumentos de cartório são reajustados todo ano. A interface deixa
 * o visitante sobrescrever qualquer valor, e a página /impostos publica a tabela
 * inteira para quem quiser conferir antes.
 */

import { toCents } from "./finance";

export type Region = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul" | "Brasil";

export const REGIONS: Region[] = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];

export interface CityTax {
  city: string;
  state: string;
  region: Region;
  /** Alíquota de ITBI em % sobre o valor da transação. */
  itbiPct: number;
  /** Alíquota anual de IPTU residencial em % sobre o valor venal. */
  iptuPct: number;
  /** Estimativa de registro de imóveis para a faixa de R$ 400 mil. */
  registryEstimate: number;
}

/**
 * ITBI e IPTU nas capitais. Os dois impostos são municipais: cada prefeitura
 * define a alíquota e a base de cálculo (que costuma ser o valor de referência
 * da prefeitura, não o da escritura). Confirme sempre antes de fechar negócio.
 *
 * As alíquotas de IPTU são as de imóvel residencial edificado. Muitas cidades
 * usam faixas progressivas por valor venal e concedem descontos por localização
 * ou por pagamento em cota única — aqui fica a faixa mais comum.
 */
export const CITY_TAXES: CityTax[] = [
  { city: "Rio Branco", state: "AC", region: "Norte", itbiPct: 2, iptuPct: 0.4, registryEstimate: 3100 },
  { city: "Macapá", state: "AP", region: "Norte", itbiPct: 2, iptuPct: 0.4, registryEstimate: 3100 },
  { city: "Manaus", state: "AM", region: "Norte", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3300 },
  { city: "Belém", state: "PA", region: "Norte", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3200 },
  { city: "Porto Velho", state: "RO", region: "Norte", itbiPct: 2, iptuPct: 0.4, registryEstimate: 3100 },
  { city: "Boa Vista", state: "RR", region: "Norte", itbiPct: 2, iptuPct: 0.3, registryEstimate: 3000 },
  { city: "Palmas", state: "TO", region: "Norte", itbiPct: 2, iptuPct: 0.4, registryEstimate: 3100 },

  { city: "Maceió", state: "AL", region: "Nordeste", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3200 },
  { city: "Salvador", state: "BA", region: "Nordeste", itbiPct: 3, iptuPct: 0.6, registryEstimate: 3500 },
  { city: "Fortaleza", state: "CE", region: "Nordeste", itbiPct: 3, iptuPct: 0.6, registryEstimate: 3400 },
  { city: "São Luís", state: "MA", region: "Nordeste", itbiPct: 2, iptuPct: 0.6, registryEstimate: 3200 },
  { city: "João Pessoa", state: "PB", region: "Nordeste", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3200 },
  { city: "Recife", state: "PE", region: "Nordeste", itbiPct: 3, iptuPct: 0.6, registryEstimate: 3400 },
  { city: "Teresina", state: "PI", region: "Nordeste", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3100 },
  { city: "Natal", state: "RN", region: "Nordeste", itbiPct: 3, iptuPct: 0.6, registryEstimate: 3300 },
  { city: "Aracaju", state: "SE", region: "Nordeste", itbiPct: 3, iptuPct: 0.5, registryEstimate: 3200 },

  { city: "Brasília", state: "DF", region: "Centro-Oeste", itbiPct: 3, iptuPct: 0.3, registryEstimate: 3700 },
  { city: "Goiânia", state: "GO", region: "Centro-Oeste", itbiPct: 2, iptuPct: 0.3, registryEstimate: 3300 },
  { city: "Cuiabá", state: "MT", region: "Centro-Oeste", itbiPct: 2, iptuPct: 0.6, registryEstimate: 3300 },
  { city: "Campo Grande", state: "MS", region: "Centro-Oeste", itbiPct: 3, iptuPct: 0.5, registryEstimate: 3300 },

  { city: "Vitória", state: "ES", region: "Sudeste", itbiPct: 2, iptuPct: 0.6, registryEstimate: 3400 },
  { city: "Belo Horizonte", state: "MG", region: "Sudeste", itbiPct: 3, iptuPct: 0.8, registryEstimate: 3500 },
  { city: "Rio de Janeiro", state: "RJ", region: "Sudeste", itbiPct: 3, iptuPct: 1.2, registryEstimate: 3600 },
  { city: "São Paulo", state: "SP", region: "Sudeste", itbiPct: 3, iptuPct: 1.0, registryEstimate: 3800 },

  { city: "Curitiba", state: "PR", region: "Sul", itbiPct: 2.7, iptuPct: 0.35, registryEstimate: 3300 },
  { city: "Porto Alegre", state: "RS", region: "Sul", itbiPct: 3, iptuPct: 0.85, registryEstimate: 3500 },
  { city: "Florianópolis", state: "SC", region: "Sul", itbiPct: 2, iptuPct: 0.5, registryEstimate: 3400 },

  { city: "Outra cidade", state: "--", region: "Brasil", itbiPct: 3, iptuPct: 0.6, registryEstimate: 3400 },
];

export interface StateVehicleTax {
  state: string;
  name: string;
  region: Region;
  /** Alíquota de IPVA em % sobre o valor venal (tabela FIPE). */
  ipvaPct: number;
  /** Taxa anual de licenciamento, em reais. */
  licensing: number;
}

/**
 * IPVA e licenciamento por estado, para carros de passeio a combustão.
 *
 * Carros elétricos, híbridos, motos e utilitários costumam ter alíquota própria,
 * e vários estados dão desconto para quem paga em cota única ou não tem multas.
 */
export const STATE_VEHICLE_TAXES: StateVehicleTax[] = [
  { state: "AC", name: "Acre", region: "Norte", ipvaPct: 2, licensing: 130 },
  { state: "AP", name: "Amapá", region: "Norte", ipvaPct: 3, licensing: 110 },
  { state: "AM", name: "Amazonas", region: "Norte", ipvaPct: 3, licensing: 160 },
  { state: "PA", name: "Pará", region: "Norte", ipvaPct: 2.5, licensing: 170 },
  { state: "RO", name: "Rondônia", region: "Norte", ipvaPct: 3, licensing: 160 },
  { state: "RR", name: "Roraima", region: "Norte", ipvaPct: 3, licensing: 150 },
  { state: "TO", name: "Tocantins", region: "Norte", ipvaPct: 2, licensing: 140 },

  { state: "AL", name: "Alagoas", region: "Nordeste", ipvaPct: 2.5, licensing: 120 },
  { state: "BA", name: "Bahia", region: "Nordeste", ipvaPct: 2.5, licensing: 190 },
  { state: "CE", name: "Ceará", region: "Nordeste", ipvaPct: 3, licensing: 220.46 },
  { state: "MA", name: "Maranhão", region: "Nordeste", ipvaPct: 2.5, licensing: 140 },
  { state: "PB", name: "Paraíba", region: "Nordeste", ipvaPct: 2.5, licensing: 130 },
  { state: "PE", name: "Pernambuco", region: "Nordeste", ipvaPct: 3, licensing: 185 },
  { state: "PI", name: "Piauí", region: "Nordeste", ipvaPct: 2.5, licensing: 130 },
  { state: "RN", name: "Rio Grande do Norte", region: "Nordeste", ipvaPct: 3, licensing: 140 },
  { state: "SE", name: "Sergipe", region: "Nordeste", ipvaPct: 2.5, licensing: 130 },

  { state: "DF", name: "Distrito Federal", region: "Centro-Oeste", ipvaPct: 3.5, licensing: 180 },
  { state: "GO", name: "Goiás", region: "Centro-Oeste", ipvaPct: 3.75, licensing: 175 },
  { state: "MT", name: "Mato Grosso", region: "Centro-Oeste", ipvaPct: 3, licensing: 200 },
  { state: "MS", name: "Mato Grosso do Sul", region: "Centro-Oeste", ipvaPct: 3.5, licensing: 210 },

  { state: "ES", name: "Espírito Santo", region: "Sudeste", ipvaPct: 2, licensing: 160 },
  { state: "MG", name: "Minas Gerais", region: "Sudeste", ipvaPct: 4, licensing: 150 },
  { state: "RJ", name: "Rio de Janeiro", region: "Sudeste", ipvaPct: 4, licensing: 331 },
  { state: "SP", name: "São Paulo", region: "Sudeste", ipvaPct: 4, licensing: 178.5 },

  { state: "PR", name: "Paraná", region: "Sul", ipvaPct: 3.5, licensing: 168 },
  { state: "RS", name: "Rio Grande do Sul", region: "Sul", ipvaPct: 3, licensing: 180 },
  { state: "SC", name: "Santa Catarina", region: "Sul", ipvaPct: 2, licensing: 200 },

  { state: "--", name: "Outro estado", region: "Brasil", ipvaPct: 3, licensing: 200 },
];

const isRealPlace = (code: string): boolean => code !== "--";

export const REAL_CITY_TAXES: CityTax[] = CITY_TAXES.filter((city) => isRealPlace(city.state));

export const REAL_STATE_VEHICLE_TAXES: StateVehicleTax[] = STATE_VEHICLE_TAXES.filter((tax) =>
  isRealPlace(tax.state),
);

export const findCityTax = (city: string): CityTax | undefined =>
  CITY_TAXES.find((entry) => entry.city === city);

export const findStateVehicleTax = (state: string): StateVehicleTax | undefined =>
  STATE_VEHICLE_TAXES.find((entry) => entry.state === state);

/** A capital do estado: é dela que saem ITBI, IPTU e emolumentos de referência. */
export const findCapitalByState = (state: string): CityTax | undefined =>
  CITY_TAXES.find((entry) => entry.state === state);

export const STATE_OPTIONS: { value: string; label: string }[] = REAL_STATE_VEHICLE_TAXES.map(
  (tax) => ({ value: tax.state, label: `${tax.name} (${tax.state})` }),
);

export const isStateCode = (value: unknown): value is string =>
  typeof value === "string" && REAL_STATE_VEHICLE_TAXES.some((tax) => tax.state === value);

/**
 * IPTU: base de cálculo e conversão para custo mensal.
 *
 * O imposto incide sobre o valor venal — o valor que a prefeitura atribui ao
 * imóvel, quase sempre abaixo do preço de mercado, porque a planta genérica de
 * valores é reajustada com atraso. Sem essa proporção, calcular o IPTU sobre o
 * preço de compra superestima o imposto.
 */
export const PROPERTY_IPTU = {
  /** Valor venal típico como % do valor de mercado. */
  venalRatioPct: 60,
} as const;

export const monthlyIptu = (
  marketValue: number,
  iptuPct: number,
  venalRatioPct: number,
): number => (marketValue * (venalRatioPct / 100) * (iptuPct / 100)) / 12;

/**
 * Seguros do financiamento imobiliário.
 * MIP e DFI são exigidos por lei (Lei 4.380/1964) em operações do SFH — não é
 * possível contratar sem. O simulador permite zerá-los apenas para efeito
 * didático, para o visitante enxergar a parcela "pura" de juros + amortização.
 */
export const PROPERTY_INSURANCE = {
  /** MIP: morte e invalidez permanente, % ao mês sobre o saldo devedor. */
  mipMonthlyPct: 0.01,
  /** DFI: danos físicos ao imóvel, % ao mês sobre o valor do imóvel. */
  dfiMonthlyPct: 0.0066,
  /** Tarifa de administração de contrato — negociável, não obrigatória. */
  adminFee: 25,
} as const;

/** Custo médio de combustível para estimar o gasto mensal com o carro. */
export const FUEL = {
  pricePerLiter: 6.2,
  kmPerLiter: 11,
  monthlyKm: 1000,
} as const;

export const monthlyFuelCost = (
  monthlyKm: number,
  kmPerLiter: number,
  pricePerLiter: number,
): number => (kmPerLiter > 0 ? (monthlyKm / kmPerLiter) * pricePerLiter : 0);

/** Depreciação típica de carro de passeio: ~20% no primeiro ano, ~10% a.a. depois. */
export const carResaleValue = (price: number, months: number): number => {
  const years = months / 12;
  const firstYear = price * Math.pow(0.8, Math.min(years, 1));
  if (years <= 1) return toCents(firstYear);
  return toCents(firstYear * Math.pow(0.9, years - 1));
};
