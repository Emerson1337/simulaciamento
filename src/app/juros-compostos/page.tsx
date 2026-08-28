import type { Metadata } from "next";
import Link from "next/link";
import CompoundSimulator from "@/components/CompoundSimulator";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Simulaciamento — Calculadora de juros compostos com aporte mensal",
  description:
    "Calcule juros compostos com valor inicial, aporte mensal, taxa ao mês ou ao ano e prazo. Veja o gráfico da evolução do patrimônio, quanto veio de juros e a tabela ano a ano. Grátis e sem cadastro.",
  alternates: { canonical: "/juros-compostos" },
  openGraph: {
    title: "Simulaciamento — Calculadora de juros compostos",
    description:
      "Valor inicial, aporte mensal, taxa e prazo. O gráfico mostra quanto do seu patrimônio veio de juros e quando o rendimento passa o depósito.",
    url: "/juros-compostos",
  },
  keywords: [
    "simulaciamento",
    "calculadora de juros compostos",
    "juros compostos",
    "simulador de investimentos",
    "aporte mensal",
    "rendimento composto",
    "quanto rende por mês",
  ],
};

const FAQ = [
  {
    question: "O que são juros compostos?",
    answer:
      "É juro que incide sobre juro. No mês seguinte, o rendimento é calculado sobre o valor inicial mais o que já rendeu — e não apenas sobre o valor inicial, como nos juros simples. Por isso a curva não é uma reta: ela vai ficando mais inclinada com o tempo.",
  },
  {
    question: "Como converter taxa anual em mensal?",
    answer:
      "Não é dividir por 12. A conversão correta é composta: a taxa mensal equivalente é (1 + taxa anual) elevado a 1/12, menos 1. Uma taxa de 12% ao ano equivale a 0,949% ao mês, não a 1%. No caminho inverso, 1% ao mês equivale a 12,68% ao ano. A calculadora acima faz as duas conversões e mostra a taxa equivalente ao lado do campo.",
  },
  {
    question: "O aporte entra no começo ou no fim do mês?",
    answer:
      "Nesta calculadora, no fim do mês: o rendimento do mês é calculado antes de o aporte entrar. É a hipótese conservadora e a mais comum. Se você aplica sempre no primeiro dia útil, o resultado real fica um pouco acima do simulado.",
  },
  {
    question: "O resultado já desconta inflação e imposto de renda?",
    answer:
      "Não. O valor final está em reais nominais, sem desconto de inflação, imposto de renda ou taxa de administração. Para ter o ganho real, use uma taxa já descontada da inflação. Em renda fixa tributada, o imposto de renda vai de 22,5% a 15% sobre o rendimento, conforme o prazo.",
  },
  {
    question: "Vale mais aumentar o aporte ou o prazo?",
    answer:
      "No começo, o aporte manda no resultado; no longo prazo, o tempo vence. Isso aparece no gráfico: existe um mês em que os juros acumulados passam o total investido, e a partir dali a maior parte do patrimônio foi construída pelo rendimento. Aumente o prazo na calculadora e observe esse ponto mudar de lugar.",
  },
  {
    question: "Posso usar isso para comparar com uma amortização de financiamento?",
    answer:
      "Sim, e é uma das contas mais úteis que existem. Compare a taxa do seu financiamento com a taxa que a aplicação rende com liquidez: se o financiamento cobra mais do que a aplicação rende, amortizar é matematicamente melhor. O simulador de imóvel mostra a economia de juros de cada aporte extra.",
  },
];

export default function JurosCompostosPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Juros compostos", path: "/juros-compostos" },
        ])}
      />

      <div className="wrap">
        <header className="page-head">
          <h1>Calculadora de juros compostos</h1>
          <p className="sub">
            Informe quanto você tem, quanto consegue aportar por mês, a taxa e o prazo. O gráfico
            mostra o patrimônio crescendo, quanto dele veio de juros e em que mês o rendimento passa
            a ser maior que o seu depósito.
          </p>
        </header>

        <CompoundSimulator />

        <AdSlot format="leaderboard" />

        <div className="prose" style={{ marginTop: 36 }}>
          <h2>Por que a curva sobe cada vez mais rápido</h2>
          <p>
            Juro composto é juro que rende juro. No primeiro mês, o rendimento incide só sobre o que
            você aplicou; no segundo, sobre o que você aplicou mais o rendimento do primeiro mês. A
            diferença parece pequena por alguns anos e depois deixa de ser: em prazos longos, a maior
            parte do patrimônio não vem dos depósitos, e sim do rendimento sobre o rendimento.
          </p>
          <p>
            É esse ponto de virada que o gráfico da evolução mostra. A linha tracejada é o total que
            saiu do seu bolso — ela cresce sempre no mesmo ritmo, porque o aporte é constante. A linha
            cheia é o patrimônio, e ela se descola cada vez mais rápido. A distância entre as duas são
            os juros.
          </p>

          <h2>Os três ingredientes, em ordem de importância</h2>
          <h3>1. Tempo</h3>
          <p>
            É o mais barato e o mais desperdiçado. Dobrar o prazo costuma render mais que dobrar o
            aporte, porque o tempo entra como expoente na conta, enquanto o aporte entra como fator.
            Teste na calculadora: mude 10 anos para 20 e compare o total de juros.
          </p>
          <h3>2. Taxa</h3>
          <p>
            Meio ponto percentual por ano parece irrelevante e não é: em trinta anos, a diferença
            entre 13,5% e 14% ao ano vira uma quantia grande. Vale lembrar que taxa maior costuma vir
            com risco maior — a calculadora assume rendimento constante, o que não existe em renda
            variável.
          </p>
          <h3>3. Aporte</h3>
          <p>
            É o que você controla todo mês e o que domina o resultado nos primeiros anos. Um aporte
            regular e modesto vence aportes grandes e esporádicos, porque cada real depositado antes
            tem mais tempo para render.
          </p>

          <h2>O que esta calculadora não faz</h2>
          <ul>
            <li>
              <strong>Não desconta inflação.</strong> O valor final está em reais de hoje sem
              correção. Para saber o ganho real, informe uma taxa já líquida de inflação.
            </li>
            <li>
              <strong>Não desconta imposto de renda.</strong> Em renda fixa tributada, o IR incide
              sobre o rendimento com alíquota de 22,5% a 15%, conforme o prazo da aplicação.
            </li>
            <li>
              <strong>Não considera oscilação.</strong> O rendimento é aplicado igual todo mês. É uma
              boa aproximação para renda fixa e uma simplificação grande para bolsa.
            </li>
          </ul>

          <p>
            Veja também:{" "}
            <Link href="/amortizacao">como funciona a amortização extra</Link> ·{" "}
            <Link href="/imovel">simulador de financiamento imobiliário</Link> ·{" "}
            <Link href="/carro">simulador de financiamento de carro</Link>.
          </p>

          <Faq items={FAQ} title="Perguntas frequentes sobre juros compostos" />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
