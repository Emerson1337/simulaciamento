# Simulaciamento

Calculadora gratuita de financiamento **imobiliário** e **de veículo** no Brasil — com os custos que as simulações de banco costumam deixar de fora: ITBI, cartório, seguros obrigatórios, IOF, IPVA, licenciamento, combustível e manutenção.

Feita para responder a pergunta que a parcela sozinha não responde: **quanto isso custa por mês, de verdade, e em quantos anos eu quito.**

![Página inicial](docs/screenshots/home.png)

---

## O que ela faz

- **Dois simuladores em rotas próprias** — `/imovel` e `/carro`, com um switch no topo para alternar.
- **Perfil único, salvo no navegador** — idade, renda, renda do segundo proponente, vínculo, score, relacionamento bancário, reserva e FGTS ficam em `/perfil` e numa gaveta acessível de qualquer página. Preenche uma vez, vale nos dois simuladores; sem preencher, os números partem de um perfil médio.
- **Taxa proposta a partir do perfil** — cada fator aparece numa tabela de ajustes transparente, com o peso em pontos percentuais que aplicou.
- **SAC e Price** — troca com um clique, comparando parcela inicial, parcela final e total de juros.
- **Amortização extra** — valor mensal, aporte anual e escolha entre reduzir prazo ou reduzir parcela, com as duas curvas de saldo devedor no mesmo gráfico.
- **CET aproximado** — calculado por TIR sobre o fluxo real (parcelas, seguros, tarifas e custos do banco), que é o número que permite comparar propostas.
- **Custo mensal completo** — condomínio e IPTU no imóvel; IPVA, licenciamento, seguro, combustível e manutenção no carro.
- **Sete visualizações por simulação** — saldo devedor, dívida contra valor de revenda do carro, parcela mês a mês, composição do total pago, evolução ano a ano, barras de custo mensal e medidor de comprometimento de renda. Paleta validada para daltonismo e contraste nos dois temas.
- **Tabelas de imposto publicadas** — `/impostos/ipva-por-estado` (27 estados) e `/impostos/itbi-por-cidade` (27 capitais), com ranking, valores em reais e o que cada linha representa por mês.
- **Tema claro e escuro** com alternância manual, layout responsivo do celular ao desktop, e barras de rolagem internas que só aparecem no hover.

### Simulador de imóvel

![Simulador de imóvel](docs/screenshots/imovel.png)

### Simulador de carro

![Simulador de carro](docs/screenshots/carro-dark.png)

### Amortização extra no gráfico

O impacto de adiantar um valor todo mês, com a curva do contrato original ao lado para comparação.

![Gráfico de saldo devedor](docs/screenshots/grafico.png)

---

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript, modo estrito |
| Estilo | CSS com design tokens, sem framework de UI |
| Gráficos | SVG escrito à mão, sem biblioteca |
| Dependências de runtime | apenas `react` e `react-dom` |
| Deploy | Vercel (todas as páginas estáticas) |

Sem back-end, sem banco de dados, sem analytics de terceiros. Todo o cálculo roda no navegador do visitante.

---

## Rodando localmente

```bash
git clone https://github.com/Emerson1337/simulaciamento.git
cd simulaciamento
npm install
npm run dev
```

Abra <http://localhost:3000>.

```bash
npm run build      # build de produção
npm start          # servir o build
npm run typecheck  # checagem de tipos
```

---

## Deploy na Vercel

1. Importe o repositório em [vercel.com/new](https://vercel.com/new).
2. A Vercel detecta o Next.js sozinho — não é preciso configurar build command nem output.
3. Ao apontar um domínio próprio, defina a variável de ambiente abaixo para que canonical, sitemap e Open Graph usem o endereço certo:

```
NEXT_PUBLIC_SITE_URL=https://seudominio.com.br
```

---

## SEO

O projeto foi montado para indexar bem desde o primeiro deploy:

- **Rotas separadas por simulador**, cada uma com `title`, `description`, canonical e Open Graph próprios — duas páginas competindo por conjuntos de busca diferentes.
- **Dados estruturados** `WebApplication`, `FAQPage` e `BreadcrumbList` em JSON-LD, renderizados no servidor. O bloco de FAQ é o que habilita as perguntas direto no resultado de busca.
- **`sitemap.xml` e `robots.txt`** gerados em build pelo Metadata API do Next.
- **Conteúdo editorial real** em cada página, além da calculadora — buscador indexa texto, e uma página só com formulário tem pouco a ranquear. Há ainda páginas de apoio sobre [SAC ou Price](/sac-ou-price), [amortização](/amortizacao), [custos de compra](/custos-de-compra), [IPVA por estado](/impostos/ipva-por-estado) e [ITBI por capital](/impostos/itbi-por-cidade), com links cruzados.
- **Todas as páginas estáticas** (prerender em build): o HTML sai pronto da CDN, com LCP baixo.
- **HTML semântico** com um `<h1>` por página, hierarquia de headings correta, `lang="pt-BR"` e skip link.

### Antes de publicar

- [ ] Definir `NEXT_PUBLIC_SITE_URL` com o domínio final
- [ ] Cadastrar a propriedade no Google Search Console e enviar o `sitemap.xml`
- [ ] Gerar imagens Open Graph (`opengraph-image.tsx` em cada rota)

---

## Anúncios

**Desligados.** A constante `ADS_ENABLED` em `src/components/AdSlot.tsx` está em
`false`, então o componente não renderiza nada — os pontos onde o anúncio
entraria seguem marcados nas páginas, sem ocupar espaço na tela. Com o volume de
acesso esperado, a receita não paga o custo de carregar script de terceiros nem
de pedir consentimento de cookie.

Para ligar, no dia em que o tráfego justificar:

1. Trocar `ADS_ENABLED` para `true`.
2. Adicionar o script do AdSense no `layout.tsx`, via `next/script`.
3. Trocar o conteúdo interno do `AdSlot` pelo `<ins className="adsbygoogle" />`
   com o client ID e o slot, e publicar o `public/ads.txt`.
4. Ativar a mensagem de consentimento de cookies no painel do AdSense — e
   corrigir o rodapé e o `/sobre`, que hoje afirmam que não há script de
   terceiros.

O AdSense também exige domínio próprio (não aceita subdomínio `*.vercel.app`) e
conteúdo original — as páginas editoriais já atendem esse critério.

---

## Como os cálculos funcionam

A lógica financeira está isolada em `src/lib/`, sem dependência de React, e pode ser reaproveitada ou testada em separado.

- **`finance.ts`** — a amortização roda mês a mês, não por fórmula fechada: corrige o saldo pelo indexador, calcula juros sobre o saldo corrigido, amortiza conforme o sistema escolhido, soma encargos e aplica os aportes extras. Inclui o CET por bisseção e o IOF de crédito.
- **`rates.ts`** — o motor de sugestão de taxa. Parte das taxas de mercado publicadas e aplica ajustes por score, entrada, tipo de renda, relacionamento, prazo e condição do veículo. Cada ajuste é devolvido com rótulo e justificativa, para a interface poder mostrar o raciocínio em vez de um número mágico.
- **`costs.ts`** — ITBI e cartório nas 27 capitais, IPVA e licenciamento nos 27 estados, parâmetros de seguro, combustível e depreciação do veículo.
- **`profile.ts` + `useProfile.ts`** — o perfil pessoal e o store que o compartilha entre a gaveta, a página `/perfil` e os dois simuladores. A leitura do `localStorage` acontece depois da hidratação, e tudo que vem de lá passa por validação campo a campo — sem `any` e sem casts.

A matemática é verificada contra as fórmulas fechadas conhecidas: parcela da Price, soma de juros da SAC (`P·i·(n+1)/2`), conservação do principal e CET igual à taxa nominal quando não há custos adicionais.

---

## Valores de referência

Coletados em **agosto de 2026**. Alíquotas e emolumentos mudam com frequência — todos são editáveis na interface.

### Como atualizar quando a Selic mudar

Tudo que acompanha a Selic vive em **`src/lib/market.ts`**, e é o único arquivo a mexer:

```ts
export const selicAnnualPct = 14;   // decisão do Copom
export const trAnnualPct = 1;       // TR projetada
export const reviewedAt = "agosto de 2026";
```

Trocar `selicAnnualPct` reposiciona sozinho:

| Derivado | Regra |
|---|---|
| Poupança | 0,5% ao mês + TR enquanto a Selic passar de 8,5%; abaixo disso, 70% da Selic |
| CDI | Selic − 0,1 ponto |
| Taxa de partida do imóvel | Selic − 2,1 pontos (SFH é financiado por poupança e FGTS, não acompanha a Selic para cima) |
| Taxa de partida do veículo | Selic + 11 pontos |

Os spreads são constantes no mesmo arquivo, para ajustar se o mercado se descolar. O que **não** deriva da Selic, e precisa ser atualizado à mão na mesma revisão: `PROPERTY_BANKS` e `VEHICLE_BANKS` (mínimos anunciados por banco), os pisos e tetos do motor de sugestão, e o mês em `reviewedAt` — que é o texto exibido no rodapé, no simulador de imóvel, na calculadora de juros e na página de metodologia.

Impostos ficam em `src/lib/costs.ts` (IPVA e licenciamento por estado, ITBI e IPTU por capital) e não dependem da Selic.

| Item | Referência |
|---|---|
| Selic | 14% a.a. |
| Financiamento imobiliário | 10,26% a 11,70% a.a. + TR (mínimos anunciados) |
| Financiamento de veículo | 1,11% a 2,11% a.m.; média do Banco Central ~1,9% a.m. |
| ITBI | 2% a 3% conforme a capital (imposto municipal) |
| IPTU | 0,3% a 1,2% ao ano sobre o valor venal |
| Cartório | tabelas de emolumentos dos tribunais estaduais |
| IPVA | 2% a 4% conforme o estado |
| IOF | 0,38% + 0,0082% ao dia, teto de 365 dias (Decreto 6.306/2007) |
| MIP e DFI | obrigatórios no SFH (Lei 4.380/1964) |
| Amortização com desconto | CDC art. 52 e Resolução CMN 4.320 |

Encontrou um valor desatualizado? Abra uma issue ou um PR.

---

## Aviso

Ferramenta de simulação, **não** oferta de crédito nem consultoria financeira. Os resultados são estimativas a partir dos valores informados. Taxa, prazo e aprovação dependem da análise de crédito de cada instituição.

## Licença

MIT
