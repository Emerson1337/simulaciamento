"use client";

import { useSyncExternalStore } from "react";

/** Estado de abertura da gaveta de perfil, compartilhado pelo cabeçalho e pelos simuladores. */

let open = false;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) listener();
};

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openProfileDrawer() {
  open = true;
  notify();
}

export function closeProfileDrawer() {
  open = false;
  notify();
}

export function useProfileDrawerOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}
