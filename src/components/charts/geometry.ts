/** Utilidades de escala compartilhadas pelos gráficos em SVG. */

export interface Padding {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Passos "redondos" para o eixo de valores: 1, 2, 2.5 e 5 vezes potência de 10. */
export function axisTicks(maxValue: number, desiredCount = 4): number[] {
  if (!Number.isFinite(maxValue) || maxValue <= 0) return [0, 1];
  const rawStep = maxValue / desiredCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const candidates = [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude);
  const step = candidates.find((candidate) => candidate >= rawStep) ?? magnitude * 10;
  const ticks: number[] = [0];
  while (ticks[ticks.length - 1] < maxValue - step * 0.0001) {
    ticks.push(ticks[ticks.length - 1] + step);
  }
  return ticks;
}

/** Espaçamento do eixo de tempo: mais largo em contratos longos. */
export function monthTickStep(maxMonth: number): number {
  if (maxMonth > 240) return 60;
  if (maxMonth > 120) return 36;
  if (maxMonth > 60) return 24;
  if (maxMonth > 24) return 12;
  return 6;
}

/**
 * Arredonda coordenadas antes de virar atributo de SVG.
 *
 * Node e o navegador podem divergir no último bit de `Math.pow`, e a diferença
 * vazava para o HTML como erro de hidratação. Uma casa decimal é mais precisão
 * do que qualquer tela consegue mostrar.
 */
export const round = (value: number, digits = 1): number => {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
};

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);
