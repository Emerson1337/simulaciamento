"use client";

import Link from "next/link";
import ProfileFields from "@/components/ProfileFields";
import { LockIcon } from "@/components/icons";
import { householdIncome } from "@/lib/profile";
import { resetProfile, useProfileState } from "@/lib/useProfile";
import { suggestRate } from "@/lib/rates";
import { findCapitalByState, findStateVehicleTax } from "@/lib/costs";
import { money, percent } from "@/lib/format";

const PROPERTY_TERM = 360;
const VEHICLE_TERM = 48;
const REFERENCE_DOWN_PCT = 30;

/**
 * Página completa do perfil.
 *
 * A gaveta serve para ajustar no meio de uma simulação; esta página serve para
 * preencher com calma e entender o efeito de cada campo — por isso o painel ao
 * lado mostra, ao vivo, o que muda nas duas calculadoras.
 */
export default function ProfilePanel() {
  const { profile, saved } = useProfileState();
  const income = householdIncome(profile);

  const vehicleTax = findStateVehicleTax(profile.state);
  const capital = findCapitalByState(profile.state);

  const property = suggestRate("IMOVEL", {
    ...profile,
    downPaymentPct: REFERENCE_DOWN_PCT,
    months: PROPERTY_TERM,
  });
  const vehicle = suggestRate("CARRO", {
    ...profile,
    downPaymentPct: REFERENCE_DOWN_PCT,
    months: VEHICLE_TERM,
    vehicleCondition: "ZERO_KM",
  });

  return (
    <div className="profile-layout">
      <div className="profile-form-card">
        <p className="hint" style={{ marginTop: 14 }}>
          <LockIcon /> Tudo fica no <code>localStorage</code> do seu navegador. Não existe servidor,
          conta nem envio de dados.
        </p>
        <ProfileFields />
        <div className="button-row">
          <span className="saved-flag">
            <span className="dot-badge" />
            {saved ? "Perfil salvo neste navegador" : "Usando o perfil médio de referência"}
          </span>
          {saved && (
            <button type="button" className="btn ghost" onClick={resetProfile}>
              Apagar meus dados
            </button>
          )}
        </div>
      </div>

      <aside className="results">
        <div className="tile lead">
          <div className="k">Renda considerada</div>
          <div className="v">{money(income)}</div>
          <div className="d">
            teto usual de parcela: {money(income * 0.3)} · prazo máximo aos {profile.age} anos:{" "}
            {property.maxMonths} meses
          </div>
        </div>

        <section className="block">
          <h2>O que o seu perfil muda</h2>
          <p className="blurb">
            Taxas estimadas com 30% de entrada, 30 anos no imóvel e 48 meses no carro 0 km.
          </p>
          <div className="scroll-x scroller">
            <table>
              <tbody>
                <tr>
                  <td>
                    <Link href="/imovel">Financiamento de imóvel</Link>
                  </td>
                  <td className="n">{percent(property.annualRatePct)} a.a.</td>
                </tr>
                <tr>
                  <td>
                    <Link href="/carro">Financiamento de carro</Link>
                  </td>
                  <td className="n">{percent(vehicle.annualRatePct)} a.a.</td>
                </tr>
                {vehicleTax && (
                  <tr>
                    <td>
                      IPVA e licenciamento em {vehicleTax.name}{" "}
                      <Link href="/impostos/ipva-por-estado">(tabela)</Link>
                    </td>
                    <td className="n">{percent(vehicleTax.ipvaPct, 2)} a.a.</td>
                  </tr>
                )}
                {capital && (
                  <tr>
                    <td>
                      ITBI e IPTU em {capital.city}{" "}
                      <Link href="/impostos/itbi-por-cidade">(tabela)</Link>
                    </td>
                    <td className="n">
                      {percent(capital.itbiPct, 2)} · {percent(capital.iptuPct, 2)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {property.warnings.length > 0 && (
            <div className="callout">
              <b>Vale saber:</b>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                {property.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="block">
          <h2>Onde conseguir cada dado</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "var(--ink-2)" }}>
            <li>
              <strong>Score:</strong> Serasa, Boa Vista e SPC dão a consulta de graça.
            </li>
            <li>
              <strong>Renda comprovada:</strong> holerite, pró-labore, DRE ou Decore — o banco quer
              documento, não extrato de aplicativo.
            </li>
            <li>
              <strong>FGTS:</strong> aplicativo do FGTS ou o site da Caixa.
            </li>
            <li>
              <strong>Restrições no CPF:</strong> Registrato, do Banco Central, mostra todas as
              operações de crédito no seu nome.
            </li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
