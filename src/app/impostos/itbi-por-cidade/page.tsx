import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import CostBars from "@/components/charts/CostBars";
import { breadcrumbJsonLd } from "@/lib/site";
import { PROPERTY_IPTU, REAL_CITY_TAXES, REGIONS, monthlyIptu, type Region } from "@/lib/costs";
import { money, money2, percent } from "@/lib/format";

export const metadata: Metadata = {
  title: "ITBI e IPTU por capital 2026: alíquotas e custo de cartório",
  description:
    "Alíquota de ITBI e de IPTU residencial nas 27 capitais brasileiras, com estimativa de registro em cartório e quanto cada imposto custa em reais num imóvel de R$ 300 mil.",
  alternates: { canonical: "/impostos/itbi-por-cidade" },
  keywords: [
    "itbi por cidade",
    "iptu por cidade",
    "alíquota itbi 2026",
    "alíquota iptu 2026",
    "quanto custa itbi",
    "registro de imóveis cartório",
  ],
};

const REFERENCE_PRICE = 300000;

const FAQ = [
  {
    question: "Quanto custa o ITBI?",
    answer:
      "Na maioria das capitais, 2% ou 3% do valor da transação. É pago à vista, antes do registro: sem a guia quitada o cartório não transfere o imóvel para o seu nome. Em um imóvel de R$ 300 mil, a diferença entre 2% e 3% é de R$ 3.000.",
  },
  {
    question: "O ITBI é calculado sobre o valor da escritura?",
    answer:
      "Sobre o maior valor entre o da transação e o valor de referência da prefeitura. Como a prefeitura mantém a própria tabela, é comum a base de cálculo ser maior que o preço pago — vale consultar a guia antes de fechar a conta do desembolso inicial.",
  },
  {
    question: "Posso financiar o ITBI e o cartório junto com o imóvel?",
    answer:
      "Alguns bancos permitem financiar parte dos custos de aquisição junto da operação, e a Caixa costuma aceitar incluir ITBI e registro. Isso alivia o caixa no ato da compra, mas você passa a pagar juros sobre o imposto por décadas.",
  },
  {
    question: "Existe desconto no registro do primeiro imóvel?",
    answer:
      "Sim. O artigo 290 da Lei 6.015 garante 50% de desconto nos emolumentos de registro para o primeiro imóvel financiado pelo Sistema Financeiro da Habitação. É um desconto que precisa ser pedido — o cartório não aplica sozinho.",
  },
  {
    question: "O IPTU varia de cidade para cidade?",
    answer:
      "Sim, e bastante: é imposto municipal. Em Brasília e Goiânia a alíquota residencial fica em torno de 0,3% ao ano; em São Paulo é 1% e no Rio de Janeiro, 1,2%. Num mesmo imóvel, a diferença entre a capital mais barata e a mais cara passa de quatro vezes. Muitas cidades ainda aplicam faixas progressivas por valor venal e descontos por localização.",
  },
  {
    question: "O IPTU é calculado sobre o preço que eu paguei pelo imóvel?",
    answer:
      "Não. Incide sobre o valor venal, que é a avaliação da prefeitura — quase sempre abaixo do preço de mercado, porque a planta genérica de valores é reajustada com atraso. Como referência, o simulador usa 60% do valor de mercado, e você pode ajustar essa proporção: o carnê do ano anterior mostra o valor venal exato do imóvel.",
  },
  {
    question: "Preciso pagar escritura pública em compra financiada?",
    answer:
      "Normalmente não. O contrato de financiamento com alienação fiduciária tem força de escritura pública por lei e vai direto para registro, o que economiza alguns milhares de reais. A escritura só é necessária em compra à vista ou em situações específicas.",
  },
];

export default function ItbiPorCidadePage() {
  const sorted = REAL_CITY_TAXES.slice().sort((a, b) => b.itbiPct - a.itbiPct);
  const byIptu = REAL_CITY_TAXES.slice().sort((a, b) => b.iptuPct - a.iptuPct);
  const averageRate =
    REAL_CITY_TAXES.reduce((sum, city) => sum + city.itbiPct, 0) /
    REAL_CITY_TAXES.length;

  const byRegion = REGIONS.map((region: Region) => ({
    region,
    cities: REAL_CITY_TAXES.filter((city) => city.region === region),
  }));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Impostos e taxas", path: "/impostos" },
          { name: "ITBI e IPTU por capital", path: "/impostos/itbi-por-cidade" },
        ])}
      />

      <div className="wrap-narrow">
        <header className="page-head">
          <span className="eyebrow">Imposto de imóvel</span>
          <h1>ITBI, IPTU e cartório nas 27 capitais</h1>
          <p className="sub">
            O ITBI é o que você paga à vista para o imóvel virar seu — média de{" "}
            {percent(averageRate, 2)} da transação nas capitais. O IPTU é o que continua chegando
            todo ano, e varia mais de quatro vezes entre a capital mais barata e a mais cara.
          </p>
        </header>

        <section className="block">
          <h2>Ranking das alíquotas</h2>
          <p className="blurb">
            Percentual sobre o valor da transação. Num imóvel de{" "}
            {money(REFERENCE_PRICE)}, cada ponto percentual vale{" "}
            {money(REFERENCE_PRICE * 0.01)} pagos de uma vez.
          </p>
          <CostBars
            rows={sorted.map((city) => ({
              label: `${city.city} (${city.state})`,
              value: city.itbiPct,
              note: `${money((REFERENCE_PRICE * city.itbiPct) / 100)} num imóvel de ${money(REFERENCE_PRICE)}`,
            }))}
            formatValue={(value) => percent(value, 2)}
          />
        </section>

        <section className="block" id="iptu">
          <h2>IPTU residencial: quem paga mais por ano</h2>
          <p className="blurb">
            Alíquota anual sobre o valor venal do imóvel residencial edificado. Ao lado, quanto isso
            representa por ano e por mês num imóvel de {money(REFERENCE_PRICE)} de mercado — o que equivale a
            um valor venal de {money(REFERENCE_PRICE * (PROPERTY_IPTU.venalRatioPct / 100))}.
          </p>
          <CostBars
            rows={byIptu.map((city) => ({
              label: `${city.city} (${city.state})`,
              value: city.iptuPct,
              note: `${money(monthlyIptu(REFERENCE_PRICE, city.iptuPct, PROPERTY_IPTU.venalRatioPct) * 12)}/ano · ${money2(monthlyIptu(REFERENCE_PRICE, city.iptuPct, PROPERTY_IPTU.venalRatioPct))}/mês`,
            }))}
            formatValue={(value) => percent(value, 2)}
          />
          <div className="callout">
            <b>Diferente do ITBI, o IPTU não acaba:</b> ele chega todo ano, enquanto o imóvel for
            seu. Entre {byIptu[byIptu.length - 1].city} e {byIptu[0].city}, a diferença passa de{" "}
            {money(
              monthlyIptu(REFERENCE_PRICE, byIptu[0].iptuPct, PROPERTY_IPTU.venalRatioPct) * 12 -
                monthlyIptu(
                  REFERENCE_PRICE,
                  byIptu[byIptu.length - 1].iptuPct,
                  PROPERTY_IPTU.venalRatioPct,
                ) *
                  12,
            )}{" "}
            por ano no mesmo imóvel.
          </div>
        </section>

        <section className="block">
          <h2>Tabela completa por região</h2>
          <p className="blurb">
            O registro segue a tabela de emolumentos do tribunal de justiça de
            cada estado e varia por faixa de valor. A coluna abaixo já aplica o
            desconto de 50% do SFH.
          </p>
          <div className="scroll-x scroller table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Capital</th>
                  <th className="n">ITBI</th>
                  <th className="n">ITBI em R$*</th>
                  <th className="n">Registro (SFH)</th>
                  <th className="n">Na compra</th>
                  <th className="n">IPTU</th>
                  <th className="n">IPTU por ano*</th>
                </tr>
              </thead>
              <tbody>
                {byRegion.map((group) => (
                  <Fragment key={group.region}>
                    <tr className="region-head">
                      <td colSpan={7}>{group.region}</td>
                    </tr>
                    {group.cities.map((city) => {
                      const itbi = (REFERENCE_PRICE * city.itbiPct) / 100;
                      const registry = city.registryEstimate / 2;
                      const iptuMonthly = monthlyIptu(
                        REFERENCE_PRICE,
                        city.iptuPct,
                        PROPERTY_IPTU.venalRatioPct,
                      );
                      return (
                        <tr key={city.city}>
                          <td>
                            {city.city}{" "}
                            <span style={{ color: "var(--muted)" }}>
                              ({city.state})
                            </span>
                          </td>
                          <td className="n">{percent(city.itbiPct, 2)}</td>
                          <td className="n">{money(itbi)}</td>
                          <td className="n">{money2(registry)}</td>
                          <td className="n">{money(itbi + registry)}</td>
                          <td className="n">{percent(city.iptuPct, 2)}</td>
                          <td className="n">{money(iptuMonthly * 12)}</td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tax-note">
            * Base de {money(REFERENCE_PRICE)} de valor de mercado. O IPTU incide sobre o valor
            venal, aqui estimado em {PROPERTY_IPTU.venalRatioPct}% do mercado —{" "}
            {money(REFERENCE_PRICE * (PROPERTY_IPTU.venalRatioPct / 100))} neste exemplo; o
            equivalente mensal de cada capital está no ranking acima. Valores de referência
            revisados em agosto de 2026: as alíquotas de ITBI e de IPTU são definidas por lei
            municipal, e a base de cálculo costuma ser o valor de referência da prefeitura, não o da
            escritura. Confirme na prefeitura e no cartório da região antes de fechar a conta.
          </p>
        </section>

        <AdSlot format="leaderboard" />

        <div className="prose">
          <h2>O desembolso que ninguém coloca na planilha</h2>
          <p>
            Quem financia imóvel guarda dinheiro para a entrada e esquece o
            resto. Entre ITBI, registro, avaliação e análise jurídica do banco,
            o custo de aquisição fica entre 4% e 6% do valor do imóvel — pago à
            vista, no mesmo mês da assinatura. Num imóvel de{" "}
            {money(REFERENCE_PRICE)} isso significa de{" "}
            {money(REFERENCE_PRICE * 0.04)} a {money(REFERENCE_PRICE * 0.06)}{" "}
            além da entrada.
          </p>
          <p>
            O <Link href="/imovel">simulador de financiamento imobiliário</Link>{" "}
            soma essas linhas automaticamente a partir da cidade escolhida e
            compara o total com a reserva que você informou no{" "}
            <Link href="/perfil">seu perfil</Link>.
          </p>

          <h2>O IPTU entra no orçamento, não na conta do banco</h2>
          <p>
            Os bancos calculam o comprometimento de renda só sobre a parcela: condomínio e IPTU ficam
            de fora da análise de crédito e dentro do seu bolso. Num imóvel de{" "}
            {money(REFERENCE_PRICE)} em São Paulo, o IPTU sozinho equivale a{" "}
            {money(monthlyIptu(REFERENCE_PRICE, 1, PROPERTY_IPTU.venalRatioPct) * 12)} por ano —{" "}
            {money2(monthlyIptu(REFERENCE_PRICE, 1, PROPERTY_IPTU.venalRatioPct))} por mês; em
            Brasília, {money(monthlyIptu(REFERENCE_PRICE, 0.3, PROPERTY_IPTU.venalRatioPct) * 12)} ao
            ano. É
            por isso que o simulador calcula o IPTU automaticamente a partir da cidade e do valor do
            imóvel, em vez de pedir um número que ninguém sabe de cabeça.
          </p>
          <p>
            Vale ainda conferir dois pontos no carnê: a maioria das prefeituras dá desconto de 4% a
            10% para pagamento em cota única, e existem isenções por faixa de valor venal, para
            aposentados e para imóvel único em várias capitais.
          </p>

          <h2>Onde economizar de verdade</h2>
          <h3>Peça o desconto de 50% no registro</h3>
          <p>
            Primeiro imóvel financiado pelo SFH tem direito à metade dos
            emolumentos de registro, pelo artigo 290 da Lei 6.015. O desconto
            precisa ser solicitado no cartório, com declaração de que é o
            primeiro imóvel.
          </p>
          <h3>Não pague escritura à toa</h3>
          <p>
            Em compra financiada, o contrato do banco já tem força de escritura
            pública. Pagar escritura em cartório de notas, nesse caso, é gastar
            alguns milhares de reais sem necessidade.
          </p>
          <h3>Confira a base de cálculo</h3>
          <p>
            Se a prefeitura atribuiu ao imóvel um valor de referência acima do
            preço real de compra, é possível contestar administrativamente. Vale
            o esforço quando a diferença é grande.
          </p>

          <p>
            Veja também:{" "}
            <Link href="/custos-de-compra">
              todos os custos além do preço do bem
            </Link>{" "}
            · <Link href="/impostos/ipva-por-estado">IPVA por estado</Link>.
          </p>

          <Faq items={FAQ} title="Perguntas frequentes sobre ITBI e cartório" />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
