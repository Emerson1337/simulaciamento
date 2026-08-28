import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import CostBars from "@/components/charts/CostBars";
import { breadcrumbJsonLd } from "@/lib/site";
import { REAL_STATE_VEHICLE_TAXES, REGIONS, type Region } from "@/lib/costs";
import { money, money2, percent } from "@/lib/format";

export const metadata: Metadata = {
  title: "IPVA por estado 2026: alíquota e licenciamento nos 27 estados",
  description:
    "Tabela do IPVA de carros de passeio em todos os estados, com a taxa anual de licenciamento e quanto isso representa por mês. Compare a alíquota do seu estado com a média nacional.",
  alternates: { canonical: "/impostos/ipva-por-estado" },
  keywords: [
    "ipva por estado",
    "alíquota ipva 2026",
    "tabela ipva",
    "licenciamento por estado",
    "quanto custa ipva",
  ],
};

const REFERENCE_PRICE = 70000;

const FAQ = [
  {
    question: "Qual estado tem o IPVA mais barato?",
    answer:
      "As menores alíquotas para carros de passeio ficam em 2%: Santa Catarina, Espírito Santo, Acre e Tocantins. As maiores ficam em 4%, em São Paulo, Minas Gerais e Rio de Janeiro. Goiás aplica 3,75%. Como o imposto incide sobre o valor de tabela do veículo, a diferença entre 2% e 4% dobra a conta.",
  },
  {
    question: "Sobre qual valor o IPVA é calculado?",
    answer:
      "Sobre o valor venal do veículo, que os estados apuram a partir da tabela FIPE do ano anterior. Como o carro desvaloriza, o IPVA cai a cada ano — em um carro novo o primeiro IPVA é sempre o mais caro. No simulador de carro usamos o valor atual do veículo, o que dá a estimativa mais conservadora.",
  },
  {
    question: "Posso pagar o IPVA em cota única com desconto?",
    answer:
      "Quase todos os estados oferecem desconto para pagamento em cota única, normalmente entre 3% e 15%, e alguns dão desconto adicional para motoristas sem infrações no ano anterior. O calendário sai em dezembro ou janeiro e é organizado pelo final da placa.",
  },
  {
    question: "Carro elétrico paga IPVA?",
    answer:
      "Depende do estado. Rio Grande do Norte, Piauí, Maranhão e Rio Grande do Sul têm isenção ou alíquota reduzida para elétricos; São Paulo e Minas Gerais cobram alíquota menor que a de carros a combustão. Confirme na Sefaz do seu estado, porque essas regras têm mudado a cada ano.",
  },
  {
    question: "O IPVA entra no financiamento?",
    answer:
      "Não. O IPVA é uma obrigação do proprietário, cobrada todo ano enquanto o carro for seu, e continua existindo depois de o financiamento acabar. É por isso que o simulador soma IPVA, licenciamento, seguro, combustível e manutenção à parcela: só assim aparece o custo mensal real.",
  },
];

export default function IpvaPorEstadoPage() {
  const sorted = REAL_STATE_VEHICLE_TAXES.slice().sort(
    (a, b) => b.ipvaPct - a.ipvaPct,
  );
  const averageRate =
    REAL_STATE_VEHICLE_TAXES.reduce((sum, tax) => sum + tax.ipvaPct, 0) /
    REAL_STATE_VEHICLE_TAXES.length;

  const byRegion = REGIONS.map((region: Region) => ({
    region,
    states: REAL_STATE_VEHICLE_TAXES.filter((tax) => tax.region === region),
  }));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Impostos e taxas", path: "/impostos" },
          { name: "IPVA por estado", path: "/impostos/ipva-por-estado" },
        ])}
      />

      <div className="wrap-narrow">
        <header className="page-head">
          <span className="eyebrow">Imposto de veículo</span>
          <h1>IPVA por estado, e o que isso pesa por mês</h1>
          <p className="sub">
            Alíquotas de referência para carros de passeio a combustão em 2026,
            com a taxa anual de licenciamento. A média nacional é de{" "}
            {percent(averageRate, 2)} do valor do carro por ano.
          </p>
        </header>

        <section className="block">
          <h2>Ranking das alíquotas</h2>
          <p className="blurb">
            Percentual do valor de tabela cobrado por ano, com o valor em reais por ano e por mês. Em
            um carro de {money(REFERENCE_PRICE)}, a diferença entre o topo e a base da lista passa de{" "}
            {money(REFERENCE_PRICE * 0.02)} por ano.
          </p>
          <CostBars
            rows={sorted.map((tax) => ({
              label: `${tax.name} (${tax.state})`,
              value: tax.ipvaPct,
              note: `${money((REFERENCE_PRICE * tax.ipvaPct) / 100)}/ano · ${money2((REFERENCE_PRICE * tax.ipvaPct) / 100 / 12)}/mês num carro de ${money(REFERENCE_PRICE)}`,
            }))}
            formatValue={(value) => percent(value, 2)}
          />
        </section>

        <section className="block">
          <h2>Tabela completa por região</h2>
          <p className="blurb">
            O licenciamento é uma taxa fixa anual, cobrada junto do IPVA na
            maioria dos estados.
          </p>
          <div className="scroll-x scroller table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Estado</th>
                  <th className="n">IPVA</th>
                  <th className="n">IPVA por ano*</th>
                  <th className="n">Licenciamento</th>
                  <th className="n">Total no 1º ano</th>
                  <th className="n">Por mês</th>
                </tr>
              </thead>
              <tbody>
                {byRegion.map((group) => (
                  <Fragment key={group.region}>
                    <tr className="region-head">
                      <td colSpan={6}>{group.region}</td>
                    </tr>
                    {group.states.map((tax) => {
                      const ipvaYearly = (REFERENCE_PRICE * tax.ipvaPct) / 100;
                      const firstYear = ipvaYearly + tax.licensing;
                      return (
                        <tr key={tax.state}>
                          <td>
                            {tax.name}{" "}
                            <span style={{ color: "var(--muted)" }}>({tax.state})</span>
                          </td>
                          <td className="n">{percent(tax.ipvaPct, 2)}</td>
                          <td className="n">{money(ipvaYearly)}</td>
                          <td className="n">{money2(tax.licensing)}</td>
                          <td className="n">{money(firstYear)}</td>
                          <td className="n">{money2(firstYear / 12)}</td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tax-note">
            * IPVA mais licenciamento para um veículo de{" "}
            {money(REFERENCE_PRICE)} de valor de tabela. Valores de referência
            revisados em agosto de 2026 — alíquotas, isenções e taxas mudam por
            lei estadual todo ano. Confirme na Sefaz do seu estado antes de
            fechar conta.
          </p>
        </section>

        <AdSlot format="leaderboard" />

        <div className="prose">
          <h2>Como o IPVA entra na conta do financiamento</h2>
          <p>
            O IPVA não tem nada a ver com o banco: é imposto estadual sobre a
            propriedade do veículo, devido todo ano enquanto o carro estiver no
            seu nome. Mas ele muda a resposta para a pergunta que importa —
            “quanto esse carro custa por mês?”. Num carro de{" "}
            {money(REFERENCE_PRICE)} em São Paulo, o IPVA sozinho equivale a{" "}
            {money(REFERENCE_PRICE * 0.04)} por ano — {money2((REFERENCE_PRICE * 0.04) / 12)} por
            mês —, e o licenciamento soma mais alguns reais.
          </p>
          <p>
            No <Link href="/carro">simulador de financiamento de carro</Link>{" "}
            você escolhe o estado e essas duas linhas entram automaticamente no
            custo mensal, junto com seguro, combustível e manutenção. É a
            diferença entre olhar a parcela e olhar o gasto real.
          </p>

          <h2>Três coisas que mudam o valor final</h2>
          <h3>1. A base de cálculo cai a cada ano</h3>
          <p>
            Como o imposto incide sobre o valor de tabela, o IPVA do segundo ano
            já é menor que o do primeiro. Em um carro novo, o primeiro IPVA é
            sempre o mais caro do contrato — vale reservar dinheiro para ele
            antes de assinar o financiamento, porque ele chega poucos meses
            depois da compra.
          </p>
          <h3>2. Cota única costuma valer a pena</h3>
          <p>
            Os descontos de cota única vão de 3% a 15%. Se o dinheiro estaria
            rendendo abaixo disso no mês, pagar de uma vez é ganho garantido.
          </p>
          <h3>3. Isenções existem e quase ninguém pede</h3>
          <p>
            Vários estados isentam veículos acima de 15 ou 20 anos, táxis,
            veículos de pessoas com deficiência e, em alguns casos, elétricos.
            Consultar a lei estadual antes de comprar um usado antigo pode
            eliminar essa linha da planilha.
          </p>

          <p>
            Veja também:{" "}
            <Link href="/impostos/itbi-por-cidade">
              ITBI e cartório por capital
            </Link>{" "}
            · <Link href="/carro">simulador de financiamento de carro</Link>.
          </p>

          <Faq items={FAQ} title="Perguntas frequentes sobre IPVA" />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
