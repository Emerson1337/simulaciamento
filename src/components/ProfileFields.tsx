"use client";

import {
  STATE_SELECT_OPTIONS,
  INCOME_TYPE_OPTIONS,
  RELATIONSHIP_OPTIONS,
  SCORE_BAND_OPTIONS,
  type IncomeType,
  type Relationship,
  type ScoreBand,
} from "@/lib/profile";
import { updateProfile, useProfileState } from "@/lib/useProfile";
import { NumberField, SelectField, TextField } from "./controls";
import { money } from "@/lib/format";

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="form-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

/**
 * Os dados pessoais, num lugar só.
 *
 * Antes cada simulador tinha a própria cópia desses campos. Agora existe um
 * perfil, salvo no navegador do visitante, que alimenta as duas calculadoras —
 * preencher uma vez basta.
 */
export default function ProfileFields() {
  const { profile } = useProfileState();

  return (
    <>
      <FormSection title="Quem vai financiar">
        <TextField
          label="Como quer ser chamado (opcional)"
          value={profile.name}
          placeholder="Seu nome"
          onChange={(name) => updateProfile({ name })}
          hint="Só aparece na tela, para o resumo ficar seu. Nada é enviado para servidor nenhum."
        />
        <SelectField
          label="Estado onde você mora"
          value={profile.state}
          onChange={(state) => updateProfile({ state })}
          options={STATE_SELECT_OPTIONS}
          hint="Define o IPVA e o licenciamento do simulador de carro e o ITBI, o IPTU e o cartório do de imóvel, pela capital do estado."
        />
        <NumberField
          label="Idade"
          value={profile.age}
          onChange={(age) => updateProfile({ age })}
          min={18}
          max={90}
          hint="Os bancos exigem que o contrato termine antes dos 80 anos e 6 meses do proponente — é isso que limita o prazo."
        />
      </FormSection>

      <FormSection title="Renda comprovada">
        <NumberField
          label="Sua renda mensal (R$)"
          value={profile.monthlyIncome}
          onChange={(monthlyIncome) => updateProfile({ monthlyIncome })}
          min={0}
          step={500}
          suffix={money(profile.monthlyIncome)}
          hint="Some tudo que você consegue comprovar em documento: holerite, pró-labore, DRE, extratos."
        />
        <NumberField
          label="Renda do segundo proponente (R$)"
          value={profile.coApplicantIncome}
          onChange={(coApplicantIncome) => updateProfile({ coApplicantIncome })}
          min={0}
          step={500}
          suffix={profile.coApplicantIncome > 0 ? money(profile.coApplicantIncome) : "sem composição"}
          hint="Compor renda com cônjuge ou familiar aumenta o limite de parcela que o banco aceita."
        />
        <SelectField<IncomeType>
          label="Tipo de renda"
          value={profile.incomeType}
          onChange={(incomeType) => updateProfile({ incomeType })}
          options={INCOME_TYPE_OPTIONS}
          hint="Renda variável (PJ ou autônomo) exige DRE, Decore ou extratos, e sai um pouco mais caro."
        />
      </FormSection>

      <FormSection title="Histórico de crédito">
        <SelectField<ScoreBand>
          label="Faixa de score"
          value={profile.scoreBand}
          onChange={(scoreBand) => updateProfile({ scoreBand })}
          options={SCORE_BAND_OPTIONS}
          hint="Consulte de graça no Serasa, no Boa Vista ou no Registrato do Banco Central."
        />
        <SelectField<Relationship>
          label="Relacionamento com o banco"
          value={profile.relationship}
          onChange={(relationship) => updateProfile({ relationship })}
          options={RELATIONSHIP_OPTIONS}
          hint="É o desconto mais fácil de conquistar: portabilidade de salário e débito automático costumam valer meio ponto."
        />
        <SelectField<"SIM" | "NAO">
          label="Situação do CPF"
          value={profile.cleanRecord ? "SIM" : "NAO"}
          onChange={(value) => updateProfile({ cleanRecord: value === "SIM" })}
          options={[
            { value: "SIM", label: "Sem restrição (nome limpo)" },
            { value: "NAO", label: "Com restrição ativa" },
          ]}
        />
      </FormSection>

      <FormSection title="Dinheiro disponível">
        <NumberField
          label="Reserva para entrada e custos (R$)"
          value={profile.savings}
          onChange={(savings) => updateProfile({ savings })}
          min={0}
          step={5000}
          suffix={money(profile.savings)}
          hint="O simulador compara essa reserva com o desembolso da compra e avisa se falta."
        />
        <NumberField
          label="Saldo de FGTS (R$)"
          value={profile.fgtsBalance}
          onChange={(fgtsBalance) => updateProfile({ fgtsBalance })}
          min={0}
          step={1000}
          suffix={money(profile.fgtsBalance)}
          hint="Pode entrar na entrada de imóvel residencial pelo SFH, se você não tiver outro imóvel na mesma região."
        />
      </FormSection>
    </>
  );
}
