import type { Metadata } from "next";
import Link from "next/link";
import CarSimulator from "@/components/CarSimulator";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title:
    "Simulaciamento - Simulador de financiamento de carro com IPVA, seguro e combustível",
  description:
    "Simule o financiamento do seu carro e descubra o custo mensal real: parcela, IOF, IPVA, licenciamento, seguro, combustível e manutenção. Teste amortizações extras e veja em quanto tempo quita.",
  alternates: { canonical: "/carro" },
  openGraph: {
    title: "Simulaciamento - Simulador de financiamento de carro",
    description:
      "Parcela, IOF, IPVA, seguro e combustível na mesma conta. Descubra quanto o carro custa por mês, de verdade.",
    url: "/carro",
  },
  keywords: [
    "simulaciamento",
    "simulador financiamento carro",
    "calculadora financiamento veículo",
    "quanto custa manter um carro",
    "IPVA",
    "IOF financiamento",
    "simular parcela carro",
  ],
};

const FAQ = [
  {
    question: "Quanto custa manter um carro por mês?",
    answer:
      "Fora a parcela, some IPVA (de 2% a 4% do valor do carro por ano, conforme o estado), licenciamento anual, seguro, combustível, manutenção e, se for o caso, estacionamento. Para um carro de R$ 90 mil rodando mil quilômetros por mês, isso costuma ficar entre R$ 900 e R$ 1.300 mensais — muitas vezes perto do valor da própria parcela.",
  },
  {
    question: "O que é o IOF no financiamento de veículo?",
    answer:
      "É um imposto federal sobre operações de crédito: 0,38% fixo mais 0,0082% ao dia, limitado a 365 dias, o que dá no máximo cerca de 3,38% do valor financiado. Ele é obrigatório e quase sempre embutido no valor financiado, o que significa que você paga juros sobre ele também.",
  },
  {
    question: "Por que a taxa de carro é tão maior que a de imóvel?",
    answer:
      "Porque a garantia é pior. Um imóvel se valoriza e é difícil de sumir; um carro desvaloriza rápido, pode ser destruído em um acidente e é mais fácil de ocultar. O banco cobra essa diferença de risco na taxa. Por isso o financiamento de veículo é cotado ao mês, com taxas que costumam ficar entre 1,1% e 2,5% mensais.",
  },
  {
    question: "Vale a pena dar mais entrada no carro?",
    answer:
      "Quase sempre. Entrada maior reduz a taxa oferecida, reduz o total de juros e encurta o período em que você deve mais do que o carro vale. Abaixo de 20% de entrada, muitas instituições recusam a operação ou cobram taxas bem acima da média.",
  },
  {
    question: "Posso antecipar parcelas e ter desconto?",
    answer:
      "Sim. A Resolução CMN 4.320 garante o desconto proporcional dos juros futuros quando você antecipa parcelas — o banco não pode cobrar os juros do período que deixou de existir. Vale confirmar como a instituição aplica o abatimento e sempre pedir a planilha atualizada depois.",
  },
  {
    question: "Financiar em 60 meses é uma boa ideia?",
    answer:
      "Costuma ser o pior dos mundos: a taxa sobe com o prazo e, como o carro desvaloriza mais rápido do que a dívida cai, você fica anos devendo mais do que o veículo vale. Se precisar de 60 meses para a parcela caber, é sinal de que o carro está acima do seu orçamento.",
  },
];

export default function CarroPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Financiamento de carro", path: "/carro" },
        ])}
      />

      <div className="wrap">
        <header className="page-head">
          <h1>Simulador de financiamento de carro</h1>
          <p className="sub">
            A parcela é só o começo. Aqui entram IOF, IPVA, licenciamento,
            seguro, combustível e manutenção — para você ver quanto o carro
            realmente custa por mês e em quanto tempo quita.
          </p>
        </header>

        <CarSimulator />

        <AdSlot format="leaderboard" />

        <div className="prose" style={{ marginTop: 36 }}>
          <h2>O custo de um carro tem três camadas</h2>

          <h3>1. O que você paga para comprar</h3>
          <p>
            A entrada, o <strong>IOF</strong> (obrigatório: 0,38% fixo mais
            0,0082% ao dia, limitado a 365 dias) e a{" "}
            <strong>tarifa de cadastro</strong>, que é negociável e costuma
            variar de R$ 500 a R$ 1.500. Tanto o IOF quanto a tarifa normalmente
            são embutidos no valor financiado — ou seja, você paga juros sobre
            eles durante todo o contrato. Peça sempre o CET, não só a taxa: é
            ele que revela esse efeito.
          </p>

          <h3>2. O que você paga ao banco todo mês</h3>
          <p>
            Praticamente todo financiamento de veículo no Brasil usa a{" "}
            <strong>Tabela Price</strong>, com parcelas fixas e taxa prefixada.
            Isso traz previsibilidade, mas concentra os juros no início do
            contrato: nos primeiros meses, a maior parte da parcela é juro, e a
            dívida cai devagar.
          </p>

          <h3>3. O que você paga só por ter o carro</h3>
          <p>
            <strong>IPVA</strong> varia de 2% a 4% do valor de tabela por ano,
            conforme o estado — no Ceará são 3%, em São Paulo e no Rio, 4%. O{" "}
            <strong>licenciamento</strong> é uma taxa anual fixa. O{" "}
            <strong>seguro</strong> não é exigido por lei, mas o banco costuma
            exigir enquanto o veículo estiver alienado. Somando combustível e
            manutenção, essa camada frequentemente iguala o valor da parcela — e
            continua existindo depois de quitado.
          </p>

          <h2>A diferença que muda tudo: o carro desvaloriza</h2>
          <p>
            Um imóvel financiado tende a se valorizar enquanto você paga. Um
            carro faz o contrário: perde cerca de 20% do valor no primeiro ano e
            algo entre 8% e 12% ao ano depois disso. Em contratos longos com
            pouca entrada, existe um período — às vezes de dois a três anos — em
            que você deve ao banco mais do que conseguiria vendendo o carro.
          </p>
          <p>
            Isso não significa que financiar um carro seja errado. Significa que
            a conta precisa ser feita com o custo total na mesa, e não só com a
            parcela. É o que o bloco “quanto o carro custa por mês, de verdade”
            faz acima.
          </p>

          <p>
            Veja também:{" "}
            <Link href="/amortizacao">como funciona a amortização extra</Link> ·{" "}
            <Link href="/sac-ou-price">SAC ou Price</Link> ·{" "}
            <Link href="/imovel">simulador de financiamento imobiliário</Link>.
          </p>

          <Faq
            items={FAQ}
            title="Perguntas frequentes sobre financiamento de veículo"
          />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
