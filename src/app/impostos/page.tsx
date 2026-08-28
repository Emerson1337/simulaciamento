import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";
import { REAL_CITY_TAXES, REAL_STATE_VEHICLE_TAXES } from "@/lib/costs";
import { percent } from "@/lib/format";

export const metadata: Metadata = {
  title: "Impostos e taxas por estado e por capital",
  description:
    "Alíquotas de referência para simular financiamento no Brasil: IPVA e licenciamento nos 27 estados, ITBI e registro de imóveis nas 27 capitais.",
  alternates: { canonical: "/impostos" },
};

const average = (values: number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

export default function ImpostosPage() {
  const ipvaRates = REAL_STATE_VEHICLE_TAXES.map((tax) => tax.ipvaPct);
  const itbiRates = REAL_CITY_TAXES.map((city) => city.itbiPct);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Impostos e taxas", path: "/impostos" },
        ])}
      />
      <div className="wrap-narrow">
        <header className="page-head">
          <span className="eyebrow">Referência</span>
          <h1>Impostos e taxas do financiamento, estado por estado</h1>
          <p className="sub">
            O imposto muda o custo mais do que meio ponto de juros, e quase ninguém checa antes de
            fechar negócio. Estas são as alíquotas que os simuladores usam como ponto de partida.
          </p>
        </header>

        <div className="link-cards">
          <Link className="link-card" href="/impostos/ipva-por-estado">
            <strong>IPVA e licenciamento por estado</strong>
            <span>
              De {percent(Math.min(...ipvaRates), 1)} a {percent(Math.max(...ipvaRates), 1)} do valor
              do carro por ano — média de {percent(average(ipvaRates), 1)} nos 27 estados.
            </span>
          </Link>
          <Link className="link-card" href="/impostos/itbi-por-cidade">
            <strong>ITBI, IPTU e cartório por capital</strong>
            <span>
              ITBI de {percent(Math.min(...itbiRates), 1)} a{" "}
              {percent(Math.max(...itbiRates), 1)} do valor do imóvel, pago à vista na compra, e o
              IPTU que chega todo ano depois.
            </span>
          </Link>
        </div>

        <div className="prose">
          <h2>Por que isso está no simulador</h2>
          <p>
            Um carro de R$ 70 mil em São Paulo paga R$ 2.800 de IPVA por ano; o mesmo carro em Santa
            Catarina paga R$ 1.400. São R$ 1.400 de diferença anual — mais do que a economia de
            trocar de banco em muitos financiamentos de veículo. No imóvel a diferença aparece de uma
            vez: um apartamento de R$ 300 mil custa R$ 9.000 de ITBI onde a alíquota é 3% e R$ 6.000
            onde é 2%. E o IPTU, que chega todo ano depois, vai de 0,3% do valor venal em Brasília
            e Goiânia a 1,2% no Rio de Janeiro.
          </p>
          <p>
            Por isso os dois simuladores já vêm com a alíquota do seu estado ou da sua cidade
            carregada, e por isso você pode sobrescrever qualquer valor: alíquota e base de cálculo
            mudam com frequência, e a única fonte definitiva é o site da prefeitura, da Sefaz ou do
            cartório.
          </p>
          <h2>O que não está nestas tabelas</h2>
          <ul>
            <li>
              Descontos de cota única do IPVA, que variam de 3% a 15% conforme o estado e o ano.
            </li>
            <li>
              Isenções: veículos com mais de 15 a 20 anos em alguns estados, táxis, pessoas com
              deficiência, e alíquotas próprias para elétricos e híbridos.
            </li>
            <li>
              Faixas progressivas de ITBI que algumas prefeituras aplicam para imóveis do programa
              habitacional.
            </li>
            <li>
              O valor de referência da prefeitura, que costuma ser maior que o valor de escritura e é
              a base real de cálculo do ITBI.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
