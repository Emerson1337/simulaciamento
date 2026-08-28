"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PROFILE, parseProfile, type Profile } from "./profile";

/**
 * Perfil compartilhado entre a gaveta, a página /perfil e os dois simuladores.
 *
 * Um store de módulo em vez de contexto: o cabeçalho e os simuladores vivem em
 * ramos diferentes da árvore e precisam ver a mesma escrita no mesmo instante.
 * A leitura do localStorage acontece na primeira inscrição — que já é depois da
 * hidratação — para o HTML do servidor e o do cliente nascerem iguais.
 */

const STORAGE_KEY = "simulaciamento.perfil.v1";
/** Tempo de quietude antes de gravar: evita uma escrita por tecla digitada. */
const WRITE_DELAY_MS = 1200;

export interface ProfileState {
  profile: Profile;
  /** Falso enquanto o visitante nunca salvou nada: estamos no perfil médio. */
  saved: boolean;
}

const PRISTINE: ProfileState = { profile: DEFAULT_PROFILE, saved: false };

let currentState: ProfileState = PRISTINE;
let hydrated = false;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

function readStorage(): ProfileState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return PRISTINE;
    return { profile: parseProfile(JSON.parse(raw)), saved: true };
  } catch {
    return PRISTINE;
  }
}

let writeTimer: number | null = null;

function writeNow() {
  if (writeTimer !== null) {
    window.clearTimeout(writeTimer);
    writeTimer = null;
  }
  if (!currentState.saved) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState.profile));
  } catch {
    // Navegação anônima ou armazenamento bloqueado: persistir é conveniência.
  }
}

/**
 * Grava depois que o visitante para de digitar. Sair da página ou esconder a aba
 * força a gravação na hora, então nada se perde dentro da janela de espera.
 */
function scheduleWrite() {
  if (writeTimer !== null) window.clearTimeout(writeTimer);
  writeTimer = window.setTimeout(writeNow, WRITE_DELAY_MS);
}

function hydrateOnce() {
  if (hydrated) return;
  hydrated = true;
  currentState = readStorage();
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    currentState = readStorage();
    notify();
  });
  window.addEventListener("pagehide", writeNow);
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  hydrateOnce();
  return () => {
    listeners.delete(listener);
  };
}

export function updateProfile(patch: Partial<Profile>) {
  const profile = { ...currentState.profile, ...patch };
  currentState = { profile, saved: true };
  scheduleWrite();
  notify();
}

export function resetProfile() {
  if (writeTimer !== null) {
    window.clearTimeout(writeTimer);
    writeTimer = null;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // idem
  }
  currentState = PRISTINE;
  notify();
}

export function useProfileState(): ProfileState {
  return useSyncExternalStore(
    subscribe,
    () => currentState,
    () => PRISTINE,
  );
}
