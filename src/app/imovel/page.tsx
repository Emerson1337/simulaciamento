import type { Metadata } from "next";
import Link from "next/link";
import PropertySimulator from "@/components/PropertySimulator";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";

export const metadata: Metadata = {
  title:
    "Simulaciamento — Simulador de financiamento imobiliário com ITBI, cartório e amortização",
  description:
    "Simule o financiamento do seu imóvel em SAC ou Price. Inclui ITBI, registro em cartório, avaliação do banco, seguros MIP e DFI, condomínio, IPTU e amortização extra. Gratuito e sem cadastro.",
  alternates: { canonical: "/imovel" },
  openGraph: {
    title: "Simulaciamento — Simulador de financiamento imobiliário",
    description:
      "Calcule parcela, entrada, ITBI, cartório e o efeito das amortizações extras no seu financiamento imobiliário.",
    url: "/imovel",
  },
  keywords: [
    "simulaciamento",
    "simulador financiamento imobiliário",
    "calculadora financiamento casa",
    "simular parcela apartamento",
    "ITBI",
    "tabela SAC imóvel",
    "amortização extra financiamento",
  ],
};

const FAQ = [
  {
    question: "Quanto custa comprar um imóvel além do preço anunciado?",
    answer:
      "Some de 4% a 6% do valor do imóvel. Os itens principais são o ITBI, que na maioria das capitais é 3% do valor da transação, o registro em cartório, a avaliação e a análise jurídica cobradas pelo banco. Em compra financiada, a escritura pública costuma ser dispensada, porque o contrato do banco já tem força de escritura pública.",
  },
  {
    question: "SAC ou Price: qual sai mais barato?",
    answer:
      "SAC paga menos juros no total, porque amortiza mais desde o começo e derruba o saldo devedor mais rápido. Em compensação, a primeira parcela é maior — cerca de 20% a 25% acima da parcela da Price no mesmo prazo. Price tem parcela fixa e cabe mais fácil no orçamento inicial, mas o custo total é maior.",
  },
  {
    question: "MIP e DFI são obrigatórios?",
    answer:
      "Sim. A Lei 4.380/1964 exige os dois em operações do Sistema Financeiro da Habitação. O MIP cobre morte e invalidez permanente do proponente e incide sobre o saldo devedor; o DFI cobre danos físicos ao imóvel e incide sobre o valor do bem. Você pode escolher a seguradora, mas não pode dispensar a cobertura.",
  },
  {
    question: "Vale a pena amortizar todo mês?",
    answer:
      "Em geral sim, e o efeito é maior no começo do contrato, quando quase toda a parcela é juro. Amortizar reduzindo o prazo economiza mais que reduzindo a parcela. A exceção é quando você tem uma aplicação rendendo acima da taxa do financiamento com liquidez — aí vale comparar antes.",
  },
  {
    question: "Qual o percentual máximo da renda que o banco aceita?",
    answer:
      "A maioria dos bancos limita a parcela a 30% da renda comprovada. Renda de sócio ou autônomo pode ser comprovada com DRE, Decore e extratos bancários, e é possível compor renda com cônjuge ou um segundo proponente para aumentar o limite.",
  },
  {
    question: "O que é a TR no financiamento imobiliário?",
    answer:
      "A Taxa Referencial corrige o saldo devedor mês a mês, além dos juros contratados. Quando o contrato é anunciado como 'TR + 11% ao ano', o custo real depende de quanto a TR rodar ao longo das próximas décadas. Existem também contratos com correção pelo IPCA ou com taxa fixa, cada um com um perfil de risco diferente.",
  },
];

export default function ImovelPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Financiamento de imóvel", path: "/imovel" },
        ])}
      />

      <div className="wrap">
        <header className="page-head">
          <h1>Simulador de financiamento imobiliário</h1>
          <p className="sub">
            Preencha seu perfil para o simulador propor uma taxa realista,
            ajuste o que quiser e veja a parcela, o desembolso na compra e em
            quantos anos você quita com amortizações extras.
          </p>
        </header>

        <PropertySimulator />

        <AdSlot format="leaderboard" />

        <div className="prose" style={{ marginTop: 36 }}>
          <h2>O que entra na conta de um financiamento imobiliário</h2>

          <h3>Custos de aquisição, pagos uma vez</h3>
          <p>
            São os valores que saem do bolso antes da primeira parcela. O{" "}
            <strong>ITBI</strong> (Imposto de Transmissão de Bens Imóveis) é
            municipal e fica em 3% do valor da transação na maior parte das
            capitais — sem ele pago, o cartório não registra a transferência. O{" "}
            <strong>registro em cartório</strong> segue a tabela de emolumentos
            do tribunal de justiça de cada estado e varia por faixa de valor;
            quem financia o primeiro imóvel pelo SFH tem direito a 50% de
            desconto, conforme o artigo 290 da Lei 6.015. O banco ainda cobra{" "}
            <strong>avaliação do imóvel e análise jurídica</strong>, algo entre
            R$ 2.000 e R$ 4.000.
          </p>
          <p>
            Um detalhe que economiza dinheiro: em compra financiada, você
            normalmente <strong>não precisa de escritura pública</strong>. O
            contrato de financiamento com alienação fiduciária tem, por lei,
            força de escritura pública, e vai direto para o registro.
          </p>

          <h3>Custos que vêm dentro da parcela</h3>
          <p>
            Além de juros e amortização, a parcela carrega os seguros
            obrigatórios <strong>MIP</strong> (morte e invalidez permanente,
            calculado sobre o saldo devedor) e <strong>DFI</strong> (danos
            físicos ao imóvel, calculado sobre o valor do bem), e geralmente uma
            tarifa de administração de contrato. A tarifa não é exigida por lei
            e é negociável; os seguros são obrigatórios, mas você pode escolher
            a seguradora.
          </p>

          <h3>Custos de morar</h3>
          <p>
            Condomínio e IPTU não entram no cálculo de comprometimento de renda
            que o banco faz, mas entram no seu orçamento todo mês — e num
            apartamento o condomínio costuma representar entre 15% e 25% do
            valor da parcela. Por isso eles aparecem no simulador.
          </p>

          <h2>Como o banco decide a sua taxa</h2>
          <p>
            As taxas anunciadas são pisos que pressupõem relacionamento com o
            banco. Na prática, a proposta que chega até você depende de cinco
            fatores: o percentual de entrada (quanto maior, menor o risco), a
            faixa de score de crédito, o tipo de renda (CLT é mais barato que
            renda variável), o prazo escolhido e — o que mais tem espaço de
            negociação — o relacionamento: portabilidade de salário, débito
            automático e produtos contratados costumam valer meio ponto
            percentual.
          </p>
          <p>
            Vale abrir relacionamento com o banco alguns meses antes de pedir a
            carta de crédito, e vale levar propostas de bancos concorrentes para
            negociar. Meio ponto em trinta anos é uma quantia grande — teste
            isso no simulador acima.
          </p>

          <p>
            Veja também:{" "}
            <Link href="/sac-ou-price">SAC ou Price, qual escolher</Link> ·{" "}
            <Link href="/amortizacao">como funciona a amortização extra</Link> ·{" "}
            <Link href="/carro">simulador de financiamento de carro</Link>.
          </p>

          <Faq
            items={FAQ}
            title="Perguntas frequentes sobre financiamento imobiliário"
          />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
