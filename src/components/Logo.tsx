/**
 * Marca do Simulaciamento.
 *
 * O símbolo são três colunas decrescentes sobre uma linha de base: é o saldo
 * devedor caindo, que é exatamente o que a ferramenta mostra. O nome é a fusão
 * de "simulador" e "financiamento", e a segunda metade fica no verde da marca
 * para a costura ficar visível.
 */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      className="mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="Simulaciamento"
    >
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <g fill="var(--accent-contrast)">
        <rect x="7" y="10" width="4.2" height="13" rx="2.1" />
        <rect x="13.9" y="14" width="4.2" height="9" rx="2.1" />
        <rect x="20.8" y="18" width="4.2" height="5" rx="2.1" />
        <circle cx="22.9" cy="10.6" r="2.1" opacity="0.55" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <>
      <LogoMark size={size} />
      <span className="word">
        Simula<em>ciamento</em>
      </span>
    </>
  );
}
