import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, SITE } from "@/lib/site";
import { reviewedAt, selicAnnualPct } from "@/lib/market";

export const metadata: Metadata = {
  title: "Sobre o projeto e metodologia de cálculo",
  description:
    "Como o simulador calcula parcelas, juros, CET e amortizações, quais fontes alimentam as taxas de referência e por que nenhum dado é enviado para servidor.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Sobre", path: "/sobre" },
        ])}
      />
      <div className="wrap-narrow">
        <header className="page-head">
          <h1>Sobre o projeto</h1>
          <p className="sub">
            Uma calculadora gratuita e de código aberto para quem quer enxergar o custo real de um
            financiamento antes de assinar.
          </p>
        </header>

        <div className="prose">
          <h2>Privacidade</h2>
          <p>
            Nada do que você digita sai do seu navegador. Não há back-end, banco de dados nem
            formulário enviado: todo o cálculo roda em JavaScript na sua própria máquina. Os valores
            preenchidos ficam salvos no <code>localStorage</code> apenas para que você não precise
            digitar tudo de novo ao voltar — e some se você limpar os dados do site.
          </p>

          <h2>Como os cálculos são feitos</h2>
          <h3>Amortização</h3>
          <p>
            A simulação roda mês a mês, não por fórmula fechada. Em cada mês o saldo é corrigido pelo
            indexador (TR no imóvel, zero no veículo, que é prefixado), os juros são calculados sobre
            o saldo corrigido, a amortização é definida pelo sistema escolhido (valor fixo na SAC,
            resíduo da prestação na Price) e os encargos são somados. As amortizações extras entram
            depois da parcela regular.
          </p>
          <h3>CET</h3>
          <p>
            O Custo Efetivo Total é a taxa interna de retorno do fluxo de caixa real: o valor
            líquido recebido na largada, descontadas as taxas cobradas pelo banco, contra todas as
            parcelas — já com seguros, tarifas e aportes extras. É calculado por bisseção e
            convertido para base anual. Como o Banco Central exige que os bancos informem o CET, é o
            número que permite comparar propostas de forma honesta.
          </p>
          <h3>Taxa sugerida pelo perfil</h3>
          <p>
            Não existe API pública que devolva a sua taxa — cada banco roda um motor de crédito
            fechado. O que a ferramenta faz é partir das taxas de mercado publicadas e aplicar os
            ajustes que os próprios bancos declaram usar: faixa de score, percentual de entrada, tipo
            de renda, relacionamento, prazo e, no caso de veículo, a idade do carro. Cada ajuste
            aparece na tela com o seu peso em pontos percentuais, para você conferir o raciocínio em
            vez de confiar num número mágico.
          </p>

          <h2>Fontes</h2>
          <ul>
            <li>
              Taxas de financiamento imobiliário e de veículo: divulgações públicas dos bancos e
              séries do Banco Central, coletadas em {reviewedAt}, com a Selic em{" "}
              {selicAnnualPct.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}% ao ano.
            </li>
            <li>ITBI: legislação municipal de cada capital.</li>
            <li>Emolumentos de cartório: tabelas dos tribunais de justiça estaduais.</li>
            <li>IPVA e licenciamento: Secretarias da Fazenda e Detrans estaduais.</li>
            <li>
              IOF: Decreto 6.306/2007. Seguros MIP e DFI: Lei 4.380/1964. Direito à amortização com
              desconto proporcional: Código de Defesa do Consumidor, artigo 52, e Resolução CMN
              4.320.
            </li>
          </ul>
          <p>
            Alíquotas e emolumentos mudam com frequência. Se você encontrar um valor desatualizado,
            abra uma issue ou um pull request no{" "}
            <a href={SITE.github} target="_blank" rel="noopener noreferrer">
              repositório do projeto
            </a>
            .
          </p>

          <h2>Aviso</h2>
          <p>
            Esta ferramenta não é consultoria financeira e não constitui oferta de crédito. Os
            resultados são estimativas. Condições reais dependem da análise de crédito de cada
            instituição.
          </p>

          <p>
            <Link href="/imovel">Simular imóvel</Link> · <Link href="/carro">Simular carro</Link>
          </p>
        </div>
      </div>
    </>
  );
}
