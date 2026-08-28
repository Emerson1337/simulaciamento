"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Tempo de quietude antes de gravar: evita uma escrita por tecla digitada. */
const WRITE_DELAY_MS = 1200;

function readRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value));
}

/**
 * Aceita do armazenamento apenas as chaves que existem nos valores padrão e cujo
 * tipo primitivo coincide. Um valor antigo, de outra versão do formulário, é
 * descartado em vez de contaminar o estado.
 */
function mergeStored<T extends object>(base: T, raw: unknown): T {
  const stored = readRecord(raw);
  const accepted = new Map<string, unknown>();
  for (const [key, fallback] of Object.entries(base)) {
    const incoming = stored[key];
    if (incoming === undefined) continue;
    if (typeof incoming !== typeof fallback) continue;
    accepted.set(key, incoming);
  }
  return { ...base, ...Object.fromEntries(accepted) };
}

/**
 * Estado que sobrevive ao reload, guardado no localStorage do próprio visitante.
 *
 * A primeira renderização usa sempre o valor padrão — ler o localStorage direto
 * no useState quebraria a hidratação, porque o HTML vem do servidor, onde esse
 * armazenamento não existe. O valor salvo entra logo depois, num efeito.
 *
 * A gravação é adiada: enquanto o visitante mexe nos controles, só o estado em
 * memória muda; a escrita acontece quando ele para. Sair da página, trocar de
 * aba ou navegar para outro simulador força a gravação na hora, então nada se
 * perde dentro da janela de espera.
 *
 * Toda leitura e escrita é protegida: navegação anônima, cookies bloqueados e
 * modo restrito fazem o acessor lançar exceção em alguns navegadores.
 */
export function usePersistentState<T extends object>(
  key: string,
  initial: T,
): [T, (patch: Partial<T>) => void, () => void] {
  const [state, setState] = useState<T>(initial);
  const latestRef = useRef<T>(state);
  const touchedRef = useRef(false);

  const write = useCallback(
    (value: T) => {
      if (!touchedRef.current) return;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignorado de propósito: persistir é conveniência, não requisito.
      }
    },
    [key],
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return;
      setState((current) => mergeStored(current, JSON.parse(raw)));
    } catch {
      // Sem persistência disponível: seguimos com os valores padrão.
    }
  }, [key]);

  useEffect(() => {
    latestRef.current = state;
    const timer = window.setTimeout(() => write(state), WRITE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state, write]);

  useEffect(() => {
    const flush = () => write(latestRef.current);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [write]);

  const patch = useCallback((changes: Partial<T>) => {
    touchedRef.current = true;
    setState((current) => ({ ...current, ...changes }));
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // idem
    }
    touchedRef.current = false;
    setState(initial);
  }, [key, initial]);

  return [state, patch, reset];
}
