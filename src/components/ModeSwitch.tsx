"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CarIcon, GrowthIcon, HouseIcon } from "./icons";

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

  return (
    <nav className="mode-switch" aria-label="Escolha a calculadora">
      <Link href="/imovel" aria-current={pathname.startsWith("/imovel") ? "page" : undefined}>
        <HouseIcon />
        <span>Imóvel</span>
      </Link>
      <Link href="/carro" aria-current={pathname.startsWith("/carro") ? "page" : undefined}>
        <CarIcon />
        <span>Carro</span>
      </Link>
      <Link
        href="/juros-compostos"
        aria-current={pathname.startsWith("/juros-compostos") ? "page" : undefined}
      >
        <GrowthIcon />
        <span>Juros</span>
      </Link>
    </nav>
  );
}
