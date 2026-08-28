import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";
import { CITY_TAXES, STATE_VEHICLE_TAXES } from "@/lib/costs";
import { percent } from "@/lib/format";

export const metadata: Metadata = {
  title: "Custos além do preço: ITBI, cartório, IOF e IPVA",
  description:
    "Tabela de ITBI por capital, custos de cartório, IOF no financiamento de veículo e alíquotas de IPVA por estado. Tudo que se paga além do preço anunciado do bem.",
  alternates: { canonical: "/custos-de-compra" },
  keywords: ["ITBI por cidade", "alíquota IPVA por estado", "custos de cartório", "IOF financiamento", "custo de comprar imóvel"],
};

const FAQ = [
  {
    question: "Quanto reservar além do valor do imóvel?",
    answer:
      "Entre 4% e 6% do valor do imóvel cobre ITBI, registro em cartório e as taxas do banco na maioria dos casos. Para um imóvel de R$ 400 mil, isso significa algo entre R$ 16 mil e R$ 24 mil além da entrada.",
  },
  {
    question: "Preciso pagar escritura pública se financiar?",
    answer:
      "Normalmente não. O contrato de financiamento com alienação fiduciária tem, por lei, força de escritura pública e vai direto para o registro de imóveis. A escritura em cartório de notas só é necessária em compra à vista ou em situações específicas.",
  },
  {
    question: "O ITBI pode ser parcelado?",
    answer:
      "Na maioria dos municípios, sim, mas o registro da transferência só sai depois da quitação integral. Vale confirmar as regras na prefeitura da sua cidade, porque cada uma define prazos e condições próprias.",
  },
];

export default function CustosPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Custos de compra", path: "/custos-de-compra" },
        ])}
      />
      <div className="wrap-narrow">
        <header className="page-head">
          <h1>Os custos que ninguém anuncia</h1>
          <p className="sub">
            O preço do anúncio nunca é o preço final. Esta página reúne os impostos e taxas que
            entram na conta de um imóvel e de um carro, com os valores de referência usados nos
            simuladores.
          </p>
        </header>

        <div className="prose">
          <h2>Comprar um imóvel</h2>
          <p>
            O <strong>ITBI</strong> é um imposto municipal cobrado sobre a transmissão do bem, e sem
            ele pago o cartório não registra a transferência. A alíquota fica em 3% na maioria das
            capitais, mas cada município define a sua — e alguns cobram sobre um valor de referência
            próprio, não sobre o preço da negociação.
          </p>

          <div className="scroll-x">
            <table>
              <thead>
                <tr>
                  <th>Cidade</th>
                  <th className="n">ITBI</th>
                  <th className="n">Registro estimado*</th>
                </tr>
              </thead>
              <tbody>
                {CITY_TAXES.filter((c) => c.state !== "--").map((c) => (
                  <tr key={c.city}>
                    <td>
                      {c.city} — {c.state}
                    </td>
                    <td className="n">{percent(c.itbiPct, 1)}</td>
                    <td className="n">
                      {c.registryEstimate.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                        maximumFractionDigits: 0,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            * Estimativa para imóvel na faixa de R$ 400 mil, antes do desconto de 50% a que tem
            direito quem financia o primeiro imóvel pelo SFH. Emolumentos seguem a tabela do tribunal
            de justiça de cada estado e mudam todo ano — confirme no cartório da região.
          </p>

          <h3>E ainda entram na conta</h3>
          <ul>
            <li>
              <strong>Avaliação e análise jurídica do banco</strong>: de R$ 2.000 a R$ 4.000, cobrado
              uma vez.
            </li>
            <li>
              <strong>Seguros MIP e DFI</strong>: obrigatórios por lei no SFH, cobrados dentro da
              parcela todo mês.
            </li>
            <li>
              <strong>Tarifa de administração de contrato</strong>: não é obrigatória e é negociável.
            </li>
          </ul>

          <h2>Comprar um carro</h2>
          <p>
            No financiamento de veículo o imposto que aparece é o <strong>IOF</strong>: 0,38% fixo
            mais 0,0082% ao dia, limitado a 365 dias — no máximo cerca de 3,38% do valor financiado.
            Ele quase sempre é embutido no financiamento, o que significa que você paga juros sobre o
            imposto durante todo o contrato.
          </p>
          <p>
            Depois da compra, o custo recorrente é dominado pelo <strong>IPVA</strong>, calculado
            sobre o valor de tabela do veículo, e pelo <strong>licenciamento</strong> anual.
          </p>

          <div className="scroll-x">
            <table>
              <thead>
                <tr>
                  <th>Estado</th>
                  <th className="n">IPVA (carros)</th>
                  <th className="n">Licenciamento</th>
                </tr>
              </thead>
              <tbody>
                {STATE_VEHICLE_TAXES.filter((x) => x.state !== "--").map((x) => (
                  <tr key={x.state}>
                    <td>
                      {x.name} — {x.state}
                    </td>
                    <td className="n">{percent(x.ipvaPct, 1)}</td>
                    <td className="n">
                      {x.licensing.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">
            Alíquotas de referência para carros de passeio a combustão em 2026. Elétricos e híbridos
            têm alíquota reduzida em vários estados. Confirme na Sefaz do seu estado.
          </p>

          <p>
            Tabelas completas, com o valor em reais por ano e por mês:{" "}
            <Link href="/impostos/ipva-por-estado">IPVA por estado</Link> ·{" "}
            <Link href="/impostos/itbi-por-cidade">ITBI e IPTU por capital</Link>.
          </p>

          <p>
            Coloque esses números para rodar:{" "}
            <Link href="/imovel">simulador de imóvel</Link> ·{" "}
            <Link href="/carro">simulador de carro</Link>.
          </p>

          <Faq items={FAQ} />
        </div>
        <AdSlot format="inline" />
      </div>
    </>
  );
}
