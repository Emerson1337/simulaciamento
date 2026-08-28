"use client";

import { useEffect, useRef } from "react";

/** Folga entre o fim da coluna e a borda de baixo da janela. */
const BOTTOM_GAP = 18;
const MIN_HEIGHT = 260;

/**
 * Coluna de controles fixa (sticky) com rolagem própria.
 *
 * A altura precisa ser medida, não declarada: enquanto a página está no topo, a
 * coluna começa abaixo do título e uma altura de `100vh - cabeçalho` faria o
 * rodapé dela cair fora da janela — com o ponteiro sobre a coluna, a rolagem
 * interna termina antes de revelar o resto, e o conteúdo do fim fica
 * inalcançável. Aqui a altura é sempre o espaço realmente visível a partir do
 * topo atual da coluna.
 */
export default function ControlRail({ children }: { children: React.ReactNode }) {
  const railRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let frame = 0;

    const measure = () => {
      frame = 0;
      const distanceFromTop = Math.max(rail.getBoundingClientRect().top, 0);
      const available = window.innerHeight - distanceFromTop - BOTTOM_GAP;
      rail.style.setProperty("--rail-max", `${Math.max(available, MIN_HEIGHT)}px`);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <aside className="rail scroller" ref={railRef}>
      {children}
    </aside>
  );
}
