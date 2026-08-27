"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Número que transita até o novo valor em vez de trocar de uma vez.
 *
 * A animação existe para dar continuidade: quando o usuário arrasta um slider,
 * ver a parcela subindo mostra a relação entre o controle e o resultado — um
 * corte seco só mostra o destino.
 *
 * Respeita `prefers-reduced-motion`: quem pediu menos movimento recebe o valor
 * final direto, sem interpolação.
 */
export default function AnimatedNumber({
  value,
  format,
  durationMs = 420,
}: {
  value: number;
  format: (value: number) => string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const from = fromRef.current;
    const to = value;

    if (reduced || from === to || !Number.isFinite(from) || !Number.isFinite(to)) {
      fromRef.current = to;
      setDisplay(to);
      return;
    }

    const start = performance.now();
    // easeOutCubic: rápido no começo, desacelerando — dá a sensação de "assentar".
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      setDisplay(from + (to - from) * ease(progress));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      fromRef.current = to;
    };
  }, [value, durationMs]);

  return <>{format(display)}</>;
}
