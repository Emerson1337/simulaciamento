import type { Metadata } from "next";
import Link from "next/link";
import Faq from "@/components/Faq";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/site";
import {
  BankIcon,
  CarIcon,
  GrowthIcon,
  HouseIcon,
  LockIcon,
  SparkIcon,
  TaxIcon,
  UserIcon,
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Simulaciamento — simulador de financiamento de imóvel e carro",
  description:
    "Calculadora gratuita de financiamento. Simule imóvel ou carro em SAC ou Price, inclua ITBI, cartório, IPVA, seguro e combustível, teste amortizações extras e descubra em quantos anos você quita.",
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    question: "O simulador é gratuito?",
    answer:
      "Sim. A ferramenta é gratuita, não pede cadastro e não envia seus dados para servidor nenhum — todo o cálculo roda no seu navegador. O código é aberto sob licença MIT.",
  },
  {
    question: "A simulação vale como proposta do banco?",
    answer:
      "Não. É uma estimativa calculada a partir dos valores que você informa, útil para planejar e para comparar propostas. A taxa e a aprovação dependem da análise de crédito de cada banco.",
  },
  {
    question: "Onde meus dados pessoais ficam guardados?",
    answer:
      "No localStorage do seu próprio navegador. O perfil (idade, renda, score, relacionamento bancário, reserva e FGTS) é salvo localmente para você não precisar digitar de novo, alimenta os dois simuladores e pode ser apagado com um clique na própria página de perfil.",
  },
  {
    question: "Qual a diferença entre simular imóvel e simular carro?",
    answer:
      "O financiamento de imóvel tem prazo longo, correção do saldo pela TR, seguros obrigatórios e impostos de transmissão como o ITBI. O de veículo é prefixado, tem prazo curto, taxa mensal bem mais alta e IOF embutido. Além disso, o carro tem custo de manutenção, IPVA, licenciamento, seguro e combustível — e desvaloriza, enquanto o imóvel tende a se valorizar.",
  },
  {
    question: "Posso simular amortização extra?",
    answer:
      "Sim, nos dois modos. Você define um valor extra mensal e um aporte anual, escolhe entre reduzir o prazo ou reduzir a parcela, e o gráfico mostra as duas curvas lado a lado — com e sem os aportes — junto da economia total em juros.",
  },
];

const FEATURES = [
  {
    icon: <TaxIcon />,
    title: "Todos os custos, não só a parcela",
    body: "ITBI, registro em cartório, avaliação do banco, MIP e DFI no imóvel. IOF, IPVA, licenciamento, seguro, combustível e manutenção no carro.",
  },
  {
    icon: <UserIcon />,
    title: "Taxa proposta a partir do seu perfil",
    body: "Preencha idade, renda, vínculo, score e relacionamento uma vez. O simulador propõe uma taxa e mostra cada ajuste que levou até ela.",
  },
  {
    icon: <SparkIcon />,
    title: "Amortização extra que você controla",
    body: "Defina quanto consegue adiantar por mês e veja em quantos anos quita, quanto economiza em juros e como a curva do saldo devedor muda.",
  },
  {
    icon: <BankIcon />,
    title: "SAC e Price lado a lado",
    body: "Troque o sistema de amortização com um clique e compare parcela inicial, parcela final e total de juros pagos ao longo do contrato.",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }])} />

      <div className="wrap">
        <section className="hero">
          <h1>Quanto custa, de verdade, financiar o que você quer comprar</h1>
          <p className="lede">
            Uma calculadora que não esconde nada: impostos, cartório, seguros obrigatórios, IPVA,
            combustível e o efeito de cada amortização extra. Gratuita e sem cadastro.
          </p>
          <div className="hero-actions">
            <Link href="/imovel" className="btn primary">
              <HouseIcon /> Simular imóvel
            </Link>
            <Link href="/carro" className="btn">
              <CarIcon /> Simular carro
            </Link>
            <Link href="/juros-compostos" className="btn">
              <GrowthIcon /> Juros compostos
            </Link>
          </div>
          <div className="hero-badges">
            <span>
              <LockIcon /> Roda no seu navegador
            </span>
            <span>
              <SparkIcon /> Sete gráficos por simulação
            </span>
            <span>
              <TaxIcon /> Impostos dos 27 estados
            </span>
          </div>
        </section>

        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <article className="feature" key={feature.title}>
              <span className="feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>

        <div className="link-cards">
          <Link className="link-card" href="/juros-compostos">
            <strong>Calculadora de juros compostos</strong>
            <span>
              Valor inicial, aporte mensal, taxa ao mês ou ao ano e prazo — com o gráfico do que os
              juros renderam.
            </span>
          </Link>
          <Link className="link-card" href="/perfil">
            <strong>Seu perfil de crédito</strong>
            <span>
              Idade, renda, score e relacionamento bancário, salvos só no seu navegador. Alimenta as
              duas calculadoras.
            </span>
          </Link>
          <Link className="link-card" href="/impostos/ipva-por-estado">
            <strong>IPVA por estado</strong>
            <span>
              De 2% a 4% do valor do carro por ano, mais licenciamento. A tabela dos 27 estados.
            </span>
          </Link>
          <Link className="link-card" href="/impostos/itbi-por-cidade">
            <strong>ITBI e IPTU por capital</strong>
            <span>
              O imposto que você paga à vista na compra e o que volta todo ano no carnê do IPTU.
            </span>
          </Link>
        </div>

        <AdSlot format="leaderboard" />

        <div className="prose" style={{ marginTop: 32 }}>
          <h2>Como usar o simulador</h2>
          <p>
            Comece pelo <Link href="/perfil">seu perfil</Link> — ou abra a gaveta “Seu perfil” no
            topo da página. Ele existe para substituir o chute: em vez de você adivinhar uma taxa, o
            simulador parte das taxas de mercado publicadas e aplica os ajustes que os bancos
            declaram usar — score, entrada, tipo de renda, relacionamento e prazo. Clique em “usar
            esta taxa” e todo o resto recalcula.
          </p>
          <p>
            Depois escolha o tipo de simulação. Em <strong>Imóvel</strong>, você informa o valor do
            bem, a entrada e a cidade — o ITBI e a estimativa de cartório são preenchidos
            automaticamente e podem ser ajustados. Em <strong>Carro</strong>, você informa o valor, a
            entrada e o estado, e o IPVA e o licenciamento vêm carregados.
          </p>
          <p>
            Por fim, brinque com o bloco de <strong>amortização extra</strong>. É onde a maioria das
            pessoas se surpreende: em financiamento longo, um aporte modesto todo mês costuma cortar
            mais de uma década do contrato.
          </p>

          <h2>Por que a parcela nunca é o custo real</h2>
          <p>
            Bancos e vendedores comunicam preço em parcela, porque parcela é o número que cabe no
            orçamento mental de qualquer pessoa. Mas a parcela omite três coisas caras: o que você
            paga antes de assinar (entrada, impostos, cartório), o que paga junto da parcela (seguros
            e tarifas) e o que paga só por ser dono do bem (condomínio e IPTU no imóvel; IPVA, seguro
            e combustível no carro).
          </p>
          <p>
            Este simulador coloca as três camadas na mesma tela. Não é para assustar — é para que a
            decisão seja tomada com o número certo na frente.
          </p>
        </div>

        <div className="prose" style={{ marginTop: 8 }}>
          <Faq items={FAQ} />
        </div>

        <AdSlot format="inline" />
      </div>
    </>
  );
}
