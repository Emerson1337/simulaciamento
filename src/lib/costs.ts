/**
 * Custos, impostos e taxas de referência — tudo editável na interface.
 *
 * Os valores abaixo são padrões de partida, não regras fixas: alíquotas mudam
 * por município e por estado, e emolumentos de cartório mudam todo ano. Cada
 * constante traz a fonte para o usuário conferir.
 */

export interface CityTax {
  city: string;
  state: string;
  /** Alíquota de ITBI em % sobre o valor da transação. */
  itbiPct: number;
  /** Estimativa de registro de imóveis para a faixa de R$ 400 mil. */
  registryEstimate: number;
  source: string;
}

/** ITBI por capital. O ITBI é municipal — sempre confirme na prefeitura. */
export const CITY_TAXES: CityTax[] = [
  {
    city: "Fortaleza",
    state: "CE",
    itbiPct: 3,
    registryEstimate: 3400,
    source: "Tabela de Emolumentos TJCE 2026",
  },
  { city: "São Paulo", state: "SP", itbiPct: 3, registryEstimate: 3800, source: "Prefeitura de SP" },
  {
    city: "Rio de Janeiro",
    state: "RJ",
    itbiPct: 3,
    registryEstimate: 3600,
    source: "Prefeitura do RJ",
  },
  {
    city: "Belo Horizonte",
    state: "MG",
    itbiPct: 3,
    registryEstimate: 3500,
    source: "Prefeitura de BH",
  },
  { city: "Curitiba", state: "PR", itbiPct: 2.7, registryEstimate: 3300, source: "Prefeitura de Curitiba" },
  { city: "Recife", state: "PE", itbiPct: 3, registryEstimate: 3400, source: "Prefeitura do Recife" },
  { city: "Salvador", state: "BA", itbiPct: 3, registryEstimate: 3500, source: "Prefeitura de Salvador" },
  { city: "Porto Alegre", state: "RS", itbiPct: 3, registryEstimate: 3500, source: "Prefeitura de POA" },
  { city: "Brasília", state: "DF", itbiPct: 3, registryEstimate: 3700, source: "GDF" },
  { city: "Outra cidade", state: "--", itbiPct: 3, registryEstimate: 3400, source: "média nacional" },
];

export interface StateVehicleTax {
  state: string;
  name: string;
  /** Alíquota de IPVA em % sobre o valor venal (tabela FIPE). */
  ipvaPct: number;
  /** Taxa anual de licenciamento, em reais. */
  licensing: number;
}

/** IPVA e licenciamento por estado (carros de passeio a combustão, 2026). */
export const STATE_VEHICLE_TAXES: StateVehicleTax[] = [
  { state: "CE", name: "Ceará", ipvaPct: 3.0, licensing: 220.46 },
  { state: "SP", name: "São Paulo", ipvaPct: 4.0, licensing: 178.5 },
  { state: "RJ", name: "Rio de Janeiro", ipvaPct: 4.0, licensing: 331.0 },
  { state: "MG", name: "Minas Gerais", ipvaPct: 4.0, licensing: 150.0 },
  { state: "PR", name: "Paraná", ipvaPct: 3.5, licensing: 168.0 },
  { state: "SC", name: "Santa Catarina", ipvaPct: 2.0, licensing: 200.0 },
  { state: "RS", name: "Rio Grande do Sul", ipvaPct: 3.0, licensing: 180.0 },
  { state: "BA", name: "Bahia", ipvaPct: 2.5, licensing: 190.0 },
  { state: "PE", name: "Pernambuco", ipvaPct: 3.0, licensing: 185.0 },
  { state: "DF", name: "Distrito Federal", ipvaPct: 3.5, licensing: 180.0 },
  { state: "GO", name: "Goiás", ipvaPct: 3.75, licensing: 175.0 },
  { state: "--", name: "Outro estado", ipvaPct: 3.0, licensing: 200.0 },
];

/**
 * Seguros do financiamento imobiliário.
 * MIP e DFI são exigidos por lei (Lei 4.380/1964) em operações do SFH — não é
 * possível contratar sem. O simulador permite zerá-los apenas para efeito
 * didático, para o usuário enxergar a parcela "pura" de juros + amortização.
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
