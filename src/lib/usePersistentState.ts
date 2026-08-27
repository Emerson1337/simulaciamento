"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Estado que sobrevive ao reload, guardado no localStorage do próprio visitante.
 *
 * A primeira renderização usa sempre o valor padrão — ler o localStorage direto
 * no useState quebraria a hidratação, porque o HTML vem do servidor, onde esse
 * armazenamento não existe. O valor salvo entra logo depois, num efeito.
 *
 * Toda leitura e escrita é protegida: navegação anônima, cookies bloqueados e
 * modo restrito fazem o acessor lançar exceção em alguns navegadores.
 */
export function usePersistentState<T extends object>(
  key: string,
  initial: T,
): [T, (patch: Partial<T>) => void, () => void] {
  const [state, setState] = useState<T>(initial);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") {
        setState((current) => ({ ...current, ...(parsed as Partial<T>) }));
      }
    } catch {
      // Sem persistência disponível: seguimos com os valores padrão.
    }
  }, [key]);

  const patch = useCallback(
    (changes: Partial<T>) => {
      setState((current) => {
        const next = { ...current, ...changes };
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Ignorado de propósito: persistir é conveniência, não requisito.
        }
        return next;
      });
    },
    [key],
  );

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // idem
    }
    setState(initial);
  }, [key, initial]);

  return [state, patch, reset];
}
