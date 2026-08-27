"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Alterna entre os dois simuladores.
 *
 * É um par de links, não um estado de componente: cada modo tem URL, título e
 * Open Graph próprios, que é o que faz o Google indexar as duas calculadoras
 * como páginas distintas. A navegação continua instantânea porque o Next faz
 * prefetch dos dois destinos.
 */
export default function ModeSwitch() {
  const pathname = usePathname();
  const isProperty = pathname.startsWith("/imovel");
  const isCar = pathname.startsWith("/carro");

  return (
    <nav className="mode-switch" aria-label="Escolha o tipo de simulação">
      <Link href="/imovel" aria-current={isProperty ? "page" : undefined}>
        <HouseIcon /> Imóvel
      </Link>
      <Link href="/carro" aria-current={isCar ? "page" : undefined}>
        <CarIcon /> Carro
      </Link>
    </nav>
  );
}

function HouseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 16v2.5M20 16v2.5M3 16v-4l2-5.5A1.5 1.5 0 0 1 6.4 5.5h11.2A1.5 1.5 0 0 1 19 6.5L21 12v4H3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="7" cy="13" r="1.2" fill="currentColor" />
      <circle cx="17" cy="13" r="1.2" fill="currentColor" />
    </svg>
  );
}
