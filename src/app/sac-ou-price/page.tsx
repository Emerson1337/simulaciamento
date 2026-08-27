import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: "SAC ou Price: qual sistema de amortização escolher",
  description:
    "Entenda a diferença entre a Tabela SAC e a Tabela Price, quanto cada uma custa em juros, como fica a parcela no começo e no fim, e em qual situação cada sistema faz mais sentido.",
  alternates: { canonical: "/sac-ou-price" },
  keywords: ["SAC ou Price", "tabela SAC", "tabela Price", "sistema de amortização", "qual sistema escolher"],
};

const FAQ = [
  {
    question: "Qual sistema paga menos juros no total?",
    answer:
      "A SAC. Como ela amortiza um valor fixo desde a primeira parcela, o saldo devedor cai mais rápido e há menos capital rendendo juros ao longo do contrato. Em um financiamento imobiliário de trinta anos, a diferença costuma passar de 30% no total de juros.",
  },
  {
    question: "Qual sistema tem a parcela inicial menor?",
    answer:
      "A Price. No mesmo prazo e na mesma taxa, a primeira parcela da Price fica cerca de 20% a 25% abaixo da primeira parcela da SAC. Isso importa porque o banco calcula o comprometimento de renda usando a primeira parcela — a Price permite financiar um valor maior com a mesma renda.",
  },
  {
    question: "A parcela da Price é realmente fixa?",
    answer:
      "A parte de juros e amortização é fixa. Mas em financiamento imobiliário a parcela ainda carrega os seguros MIP e DFI, e o MIP cai conforme o saldo devedor diminui. Além disso, a correção pela TR reajusta o saldo e, com ele, a parcela. Na prática, a parcela da Price varia um pouco.",
  },
  {
    question: "Posso trocar de sistema depois de assinar?",
    answer:
      "Não dentro do mesmo contrato. A troca só acontece via portabilidade para outro banco ou renegociação, e nos dois casos o contrato é refeito com as condições vigentes no momento.",
  },
];

export default function SacOuPricePage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "SAC ou Price", path: "/sac-ou-price" },
        ])}
      />
      <div className="wrap-narrow">
        <header className="page-head">
          <h1>SAC ou Price: qual escolher</h1>
          <p className="sub">
            Os dois sistemas cobram a mesma taxa de juros. O que muda é o ritmo com que você devolve
            o dinheiro — e isso muda bastante o total pago.
          </p>
        </header>

        <div className="prose">
          <h2>A diferença em uma frase</h2>
          <p>
            Na <strong>SAC</strong>, você amortiza um valor fixo todo mês e a parcela cai ao longo do
            tempo. Na <strong>Price</strong>, a parcela é que fica fixa, e a amortização começa
            pequena e vai crescendo. Como na Price o saldo devedor demora mais para cair, ele rende
            mais juros.
          </p>

          <h2>O que isso significa na prática</h2>
          <p>
            Pegue um financiamento de R$ 280 mil em trinta anos a 11,5% ao ano. Na SAC, a primeira
            parcela sai perto de R$ 3.400 e a última, perto de R$ 800. Na Price, todas ficam em torno
            de R$ 2.750. A Price parece mais barata, e no primeiro mês é. Ao longo do contrato,
            porém, ela costuma custar mais de R$ 150 mil a mais em juros.
          </p>
          <p>
            O melhor jeito de sentir isso é trocar o sistema no{" "}
            <Link href="/imovel">simulador de imóvel</Link> e olhar dois números: a primeira parcela
            e o total de juros.
          </p>

          <h2>Quando cada uma faz sentido</h2>

          <h3>Escolha SAC se…</h3>
          <ul>
            <li>a primeira parcela cabe confortavelmente no seu orçamento;</li>
            <li>você quer pagar menos juros no total e não pretende trocar de imóvel logo;</li>
            <li>
              sua renda é estável ou crescente — a parcela vai ficando mais leve a cada ano que
              passa.
            </li>
          </ul>

          <h3>Escolha Price se…</h3>
          <ul>
            <li>a parcela inicial da SAC estoura o limite de 30% da renda que o banco aceita;</li>
            <li>você prefere previsibilidade a economia;</li>
            <li>
              pretende amortizar com frequência — aportes extras reduzem muito a desvantagem da
              Price, porque atacam o saldo devedor diretamente.
            </li>
          </ul>

          <h2>Um detalhe que quase ninguém considera</h2>
          <p>
            Como o banco calcula o comprometimento de renda pela primeira parcela, a Price permite
            aprovar um valor financiado maior com a mesma renda. Se o objetivo é conseguir o crédito,
            a Price ajuda. Se o objetivo é gastar menos, a SAC ganha. São perguntas diferentes, e
            vale saber qual das duas você está fazendo.
          </p>

          <Faq items={FAQ} />
        </div>
        <AdSlot format="inline" />
      </div>
    </>
  );
}
