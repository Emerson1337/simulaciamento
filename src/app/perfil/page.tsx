import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";
import ProfilePanel from "./ProfilePanel";

export const metadata: Metadata = {
  title: "Seu perfil de crédito",
  description:
    "Preencha idade, renda, tipo de vínculo, score e relacionamento bancário uma única vez: os dois simuladores passam a propor taxa e limites com base no seu perfil. Os dados ficam apenas no seu navegador.",
  alternates: { canonical: "/perfil" },
};

export default function PerfilPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Seu perfil", path: "/perfil" },
        ])}
      />
      <div className="wrap">
        <header className="page-head">
          <span className="eyebrow">Perfil</span>
          <h1>Preencha uma vez, use nos dois simuladores</h1>
          <p className="sub">
            É o que substitui o chute na taxa: em vez de você adivinhar quanto o banco vai cobrar, o
            simulador parte das taxas de mercado e aplica os ajustes que os bancos declaram usar.
            Nada sai do seu navegador.
          </p>
        </header>
        <ProfilePanel />
      </div>
    </>
  );
}
