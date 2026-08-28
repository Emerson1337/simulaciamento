"use client";

import Link from "next/link";
import { labelOf, INCOME_TYPE_OPTIONS, SCORE_BAND_OPTIONS, householdIncome } from "@/lib/profile";
import { openProfileDrawer } from "@/lib/useDrawer";
import { useProfileState } from "@/lib/useProfile";
import { money } from "@/lib/format";
import { UserIcon } from "./icons";

/**
 * Resumo do perfil no topo do painel de controles.
 *
 * Substitui o formulário inteiro que ficava aqui: mostra o que o cálculo está
 * usando e leva à gaveta para mudar.
 */
export default function ProfileSummaryCard() {
  const { profile, saved } = useProfileState();
  const income = householdIncome(profile);
  const initial = profile.name.trim().charAt(0).toUpperCase();

  return (
    <div className="profile-card">
      <div className="who">
        <span className="avatar" aria-hidden="true">
          {initial || <UserIcon />}
        </span>
        <div>
          <div className="name">{profile.name.trim() || "Perfil médio"}</div>
          <div className="meta">
            {profile.age} anos · {profile.state} ·{" "}
            {labelOf(INCOME_TYPE_OPTIONS, profile.incomeType)}
          </div>
        </div>
      </div>

      <div className="facts">
        <div>
          <div className="k">Renda</div>
          <div className="v">{money(income)}</div>
        </div>
        <div>
          <div className="k">Score</div>
          <div className="v" style={{ fontSize: 12.5 }}>
            {labelOf(SCORE_BAND_OPTIONS, profile.scoreBand).split(" — ")[0]}
          </div>
        </div>
      </div>

      <div className="button-row">
        <button type="button" className="btn small primary" onClick={openProfileDrawer}>
          {saved ? "Editar perfil" : "Preencher meu perfil"}
        </button>
        <Link href="/perfil" className="btn small">
          Ver tudo
        </Link>
      </div>
      {!saved && (
        <p className="hint">
          Você está vendo os números de uma pessoa média. Preencha para o simulador propor uma taxa
          com a sua cara.
        </p>
      )}
    </div>
  );
}
