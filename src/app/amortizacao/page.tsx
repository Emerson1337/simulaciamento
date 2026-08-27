import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amortização extra: reduzir prazo ou reduzir parcela",
  description:
    "Como funciona a amortização extraordinária, por que reduzir o prazo economiza mais juros que reduzir a parcela, e quando vale mais investir o dinheiro em vez de amortizar.",
  alternates: { canonical: "/amortizacao" },
  keywords: [
    "amortização extra",
    "amortizar financiamento",
    "reduzir prazo ou parcela",
    "amortização extraordinária",
    "quitar financiamento antes",
  ],
};

const FAQ = [
  {
    question: "Reduzir prazo ou reduzir parcela: qual é melhor?",
    answer:
      "Reduzir o prazo economiza mais juros, porque elimina os meses finais do contrato inteiros — com juros, seguros e tarifas. Reduzir a parcela alivia o orçamento imediato, mas mantém o contrato até o fim, e você continua pagando encargos por todos aqueles meses.",
  },
  {
    question: "O banco pode recusar a amortização ou cobrar multa?",
    answer:
      "Não. A amortização antecipada é um direito do consumidor, garantido pelo artigo 52 do Código de Defesa do Consumidor, com desconto proporcional dos juros futuros. Não pode haver multa nem cobrança de tarifa para amortizar.",
  },
  {
    question: "Quando NÃO vale a pena amortizar?",
    answer:
      "Quando você tem dívidas mais caras, como cartão ou cheque especial — quite essas primeiro. Quando não tem reserva de emergência, porque dinheiro colocado no imóvel não volta fácil. E quando tem uma aplicação segura rendendo, líquida e já descontado o imposto, acima da taxa do seu financiamento.",
  },
  {
    question: "Faz diferença amortizar no começo ou no fim do contrato?",
    answer:
      "Faz, e é grande. No início, quase toda a parcela é juro e o saldo devedor está no máximo, então cada real amortizado elimina muitos anos de juros futuros. Perto do fim, o saldo já é pequeno e o efeito é bem menor. Amortização é um jogo em que começar cedo vale mais que aportar muito.",
  },
];

export default function AmortizacaoPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Amortização extra", path: "/amortizacao" },
        ])}
      />
      <div className="wrap-narrow">
        <header className="page-head">
          <h1>Como funciona a amortização extra</h1>
          <p className="sub">
            É a única alavanca que continua nas suas mãos depois de assinar o contrato — e costuma
            valer mais do que qualquer negociação de taxa.
          </p>
        </header>

        <div className="prose">
          <h2>O que acontece quando você amortiza</h2>
          <p>
            Um pagamento extra não é uma parcela adiantada: ele vai integralmente contra o{" "}
            <strong>saldo devedor</strong>. Como os juros do mês seguinte são calculados sobre esse
            saldo, todo real amortizado hoje elimina os juros que aquele real geraria em cada um dos
            meses restantes. É por isso que o efeito parece desproporcional ao valor aportado.
          </p>

          <h2>As duas formas de usar o abatimento</h2>
          <h3>Reduzir o prazo</h3>
          <p>
            A parcela continua a mesma e o contrato termina antes. Você corta os últimos meses
            inteiros — com juros, seguros e tarifas. É a opção que mais economiza.
          </p>
          <h3>Reduzir a parcela</h3>
          <p>
            O prazo continua o mesmo e a prestação diminui. Alivia o orçamento agora, mas o contrato
            segue até o fim e os encargos mensais continuam existindo por todos aqueles meses. Faz
            sentido quando o aperto no orçamento é o problema imediato.
          </p>
          <p>
            No <Link href="/imovel">simulador de imóvel</Link> você troca entre as duas estratégias e
            vê a diferença em reais e em anos.
          </p>

          <h2>Por que o começo do contrato importa tanto</h2>
          <p>
            No primeiro ano de um financiamento longo, algo entre 75% e 85% de cada parcela é apenas
            juro. O saldo devedor está no ponto máximo e cada real amortizado tem o maior efeito
            possível. Perto do fim acontece o inverso: a parcela é quase toda amortização e sobra
            pouco juro futuro para eliminar.
          </p>
          <p>
            A consequência prática é contraintuitiva: um aporte modesto e constante desde o primeiro
            ano vence, com folga, um aporte grande feito tarde.
          </p>

          <h2>Amortizar ou investir?</h2>
          <p>
            A comparação honesta é entre a taxa do seu financiamento e o rendimento líquido de uma
            aplicação segura e líquida — já descontado o imposto de renda. Se o financiamento custa
            mais que a aplicação rende, amortizar ganha. E existe um fator que não aparece na
            planilha: amortizar tem retorno garantido, enquanto rendimento futuro é expectativa.
          </p>
          <p>
            Antes de qualquer uma das duas coisas, porém, monte a reserva de emergência e quite
            dívidas caras. Dinheiro colocado dentro de um imóvel é difícil de tirar de volta.
          </p>

          <Faq items={FAQ} />
        </div>
        <AdSlot format="inline" />
      </div>
    </>
  );
}
