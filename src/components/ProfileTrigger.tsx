"use client";

import { openProfileDrawer } from "@/lib/useDrawer";
import { useProfileState } from "@/lib/useProfile";
import { UserIcon } from "./icons";

/** Botão do cabeçalho que abre a gaveta de perfil. */
export default function ProfileTrigger() {
  const { profile, saved } = useProfileState();
  const label = saved && profile.name ? profile.name.split(" ")[0] : "Seu perfil";

  return (
    <button
      type="button"
      className="icon-button"
      onClick={openProfileDrawer}
      aria-label="Abrir seu perfil"
    >
      <UserIcon />
      <span className="hide-sm">{label}</span>
      {saved ? <span className="dot-badge" aria-hidden="true" /> : null}
    </button>
  );
}
