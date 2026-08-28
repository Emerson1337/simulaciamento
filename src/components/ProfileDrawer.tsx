"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { closeProfileDrawer, useProfileDrawerOpen } from "@/lib/useDrawer";
import { resetProfile, useProfileState } from "@/lib/useProfile";
import ProfileFields from "./ProfileFields";
import { CloseIcon, LockIcon } from "./icons";

/**
 * Gaveta de perfil.
 *
 * Os dados pessoais saíram do meio dos controles de cada simulador: agora ficam
 * atrás de um único botão no cabeçalho, disponíveis em qualquer página, e as
 * telas de cálculo respiram.
 */
export default function ProfileDrawer() {
  const open = useProfileDrawerOpen();
  const { saved } = useProfileState();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProfileDrawer();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div className="drawer-backdrop" onClick={closeProfileDrawer} />
      <div
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Seu perfil"
        ref={panelRef}
      >
        <div className="drawer-head">
          <h2>Seu perfil</h2>
          <button type="button" className="close" onClick={closeProfileDrawer} aria-label="Fechar">
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-body scroller">
          <p className="hint" style={{ marginTop: 12 }}>
            <LockIcon /> Fica salvo só no seu navegador e alimenta os dois simuladores. Sem
            preencher, usamos o perfil de uma pessoa média.
          </p>
          <ProfileFields />
        </div>

        <div className="drawer-foot">
          <button type="button" className="btn primary" onClick={closeProfileDrawer}>
            Aplicar e fechar
          </button>
          <Link href="/perfil" className="btn small" onClick={closeProfileDrawer}>
            Página completa
          </Link>
          {saved && (
            <button type="button" className="btn ghost" onClick={resetProfile}>
              Apagar
            </button>
          )}
        </div>
      </div>
    </>
  );
}
