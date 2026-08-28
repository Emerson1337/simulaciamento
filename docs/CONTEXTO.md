# Contexto completo do projeto

Documento de passagem de bastão. Reúne de onde o projeto veio, o que se
descobriu pelo caminho, por que cada decisão foi tomada e o que ficou pendente.
Escrito para que alguém — você daqui a três meses, um colaborador, ou uma
sessão nova do Claude Code — consiga trabalhar aqui sem precisar reconstruir o
raciocínio.

> Para o resumo operacional que o Claude Code carrega automaticamente, veja
> [`CLAUDE.md`](../CLAUDE.md) na raiz. Este arquivo é o aprofundamento.

---

## 1. De onde veio

O projeto nasceu de uma simulação pessoal: uma compra de imóvel em Fortaleza,
com metade de entrada, e a pergunta de quanto aquilo custaria de verdade — não a
parcela que o banco anuncia, mas o total com ITBI, cartório, seguros obrigatórios
e condomínio, e quanto uma amortização mensal encurtaria o contrato.

A conclusão daquele exercício foi que **nenhum simulador de banco responde essa
pergunta**, porque todos são funis de venda: mostram a parcela, escondem o resto.
Daí a decisão de generalizar o exercício em ferramenta pública.

Três consequências disso moldam o projeto inteiro:

1. **Nenhum dado pessoal no código.** O que era um cenário de uma pessoa virou um
   formulário de perfil que qualquer visitante preenche.
2. **A honestidade é o produto.** Se a ferramenta esconder um custo, ela vira mais
   um simulador de banco. Por isso o CET aparece, o custo de propriedade aparece,
   e o motor de taxa mostra o próprio raciocínio.
3. **Precisa ser encontrável.** A intenção declarada é ser uma calculadora livre
   na internet, monetizada por anúncios. Isso faz de SEO e performance requisitos
   de produto, não polimento posterior.

---

## 2. O domínio: financiamento no Brasil

Conhecimento necessário para mexer no projeto sem quebrar a correção.

### Sistemas de amortização

**SAC** amortiza um valor fixo por mês (`P/n`). Como o saldo cai linearmente, os
juros caem junto e a parcela decresce. A soma dos juros é uma progressão
aritmética: `P · i · (n+1) / 2`.

**Price** mantém a parcela fixa. A amortização começa pequena e cresce; nos
primeiros anos a maior parte da prestação é juro. Parcela:

```
PMT = P · i / (1 − (1+i)^−n)
```

No mesmo prazo e taxa, a Price cobra bem mais juros no total, mas tem parcela
inicial 20–25% menor. Isso importa além do custo: **o banco calcula o
comprometimento de renda pela primeira parcela**, então a Price aprova um valor
financiado maior com a mesma renda. São perguntas diferentes — "quero gastar
menos" pede SAC, "quero conseguir o crédito" pede Price.

### Correção monetária

Contratos imobiliários no SFH são anunciados como "TR + X% ao ano". A TR corrige
o **saldo devedor** mês a mês, antes dos juros. Financiamento de veículo é
prefixado: sem correção. Por isso `LoanInput.indexationPct` existe e vale zero no
modo carro.

### Seguros obrigatórios

A Lei 4.380/1964 exige dois seguros em operações do SFH:

- **MIP** (morte e invalidez permanente) — incide sobre o **saldo devedor**, então
  cai ao longo do contrato. Mais barato para proponentes jovens.
- **DFI** (danos físicos ao imóvel) — incide sobre o **valor do imóvel**, então é
  praticamente constante.

Não dá para contratar sem. O simulador permite zerá-los, mas rotulado como
recurso didático — a parcela sem eles não existe no mundo real. A **tarifa de
administração de contrato**, ao contrário, não é exigida por lei e é negociável;
por isso ela aparece separada e editável.

### Custos de aquisição do imóvel

- **ITBI** — imposto **municipal** sobre a transmissão. 3% na maioria das
  capitais. Sem ele pago, o cartório não registra. Alguns municípios calculam
  sobre um valor de referência próprio, não sobre o preço negociado.
- **Registro em cartório** — segue a tabela de emolumentos do tribunal de justiça
  de cada estado, por faixa de valor. Quem financia o **primeiro imóvel pelo SFH**
  tem 50% de desconto (Lei 6.015, art. 290).
- **Avaliação e análise jurídica do banco** — R$ 2.000 a R$ 4.000, cobrado uma vez.
- **Escritura pública** — em compra financiada normalmente **não é necessária**: o
  contrato com alienação fiduciária tem força de escritura pública por lei e vai
  direto ao registro. Por isso o checkbox vem desmarcado por padrão, com a
  explicação ao lado. É uma economia real que muita gente paga sem precisar.

Na prática, some 4% a 6% do valor do imóvel para tudo isso.

### Financiamento de veículo

Taxa cotada **ao mês**, não ao ano — e muito mais alta, porque a garantia é pior:
carro desvaloriza, pode ser destruído, é fácil de ocultar.

- **IOF** — obrigatório: 0,38% fixo + 0,0082% ao dia, **limitado a 365 dias**
  (Decreto 6.306/2007), teto de ~3,38% do financiado. Quase sempre embutido no
  valor financiado, o que significa que se paga juros sobre o imposto.
- **Tarifa de cadastro** — negociável, também costuma ser embutida.
- **IPVA** — 2% a 4% do valor de tabela por ano, conforme o estado. No Ceará, 3%.
- **Licenciamento** — taxa anual fixa por estado.
- **Seguro** — não é exigido por lei, mas o banco costuma exigir enquanto o
  veículo estiver alienado.

O ponto que a ferramenta faz questão de mostrar: somados, IPVA, seguro,
combustível e manutenção frequentemente **igualam o valor da parcela** — e
continuam existindo depois de quitado. E, ao contrário do imóvel, o carro
desvaloriza: em contratos longos com pouca entrada há um período em que se deve
mais do que o carro vale.

### CET

O Custo Efetivo Total é a TIR do fluxo de caixa real: o líquido recebido na
largada (principal menos custos do banco) contra todas as parcelas, já com
seguros, tarifas e aportes. O Banco Central obriga os bancos a informá-lo, e é o
único número que permite comparar propostas — uma taxa baixa com tarifas altas
perde de uma taxa maior sem tarifas.

Calculado por bisseção em `effectiveAnnualCost`. A checagem que garante a
correção: **sem custos adicionais, o CET tem que dar exatamente a taxa nominal**.

### Direitos do consumidor

- **Amortização antecipada com desconto proporcional dos juros futuros** é direito
  garantido (CDC art. 52). Não pode haver multa nem tarifa.
- Em veículo, a **Resolução CMN 4.320** trata do mesmo direito.

---

## 3. Taxas de referência (agosto de 2026)

Coletadas de divulgações públicas dos bancos e séries do Banco Central. Todas
editáveis na interface — o objetivo é dar um ponto de partida honesto, não fingir
precisão que não existe.

### Imobiliário (% ao ano + TR)

| Banco | Taxa mínima |
|---|---|
| Caixa | 10,26% |
| Banco do Brasil | 11,60% |
| Santander | 11,69% |
| Itaú | 11,70% |
| Bradesco | 11,70% |

São **mínimos anunciados**, que pressupõem relacionamento. Sem conta-salário e
produtos contratados, a proposta vem acima disso.

### Veículo (% ao mês)

| Instituição | Taxa |
|---|---|
| Caixa | 1,11% |
| Banco Inter | 1,73% |
| Bradesco | 1,80% |
| Média do mercado (BC) | ~1,90% |
| Santander | 2,11% |

Bancos de montadora (Mercedes, BMW, RCI) chegam a 0,54–0,96% em campanhas
promocionais de 0 km.

### Impostos e taxas

| Item | Valor |
|---|---|
| ITBI | 3% na maioria das capitais |
| IPVA Ceará | 3% (SP e RJ: 4%; SC: 2%) |
| Licenciamento CE | R$ 220,46 |
| IOF | 0,38% + 0,0082%/dia, teto 365 dias |
| Cartório (imóvel de R$ 400 mil, CE) | ~R$ 3.400 antes do desconto SFH |

Fontes completas no [README](../README.md#valores-de-referência).

---

## 4. Arquitetura

```
src/
├─ app/                    rotas (App Router, todas estáticas)
│  ├─ layout.tsx           metadata base, fontes, JSON-LD global
│  ├─ page.tsx             home
│  ├─ imovel/page.tsx      calculadora + conteúdo editorial + FAQ
│  ├─ carro/page.tsx       idem
│  ├─ sac-ou-price/        conteúdo de apoio
│  ├─ amortizacao/         conteúdo de apoio
│  ├─ custos-de-compra/    tabelas de ITBI e IPVA
│  ├─ sobre/               metodologia e privacidade
│  ├─ sitemap.ts           gerado em build
│  ├─ robots.ts            gerado em build
│  └─ globals.css          design tokens + todo o estilo
├─ components/
│  ├─ PropertySimulator    calculadora de imóvel (client)
│  ├─ CarSimulator         calculadora de veículo (client)
│  ├─ ProfileForm          perfil → taxa sugerida
│  ├─ BalanceChart         gráfico SVG do saldo devedor
│  ├─ AnimatedNumber       transição dos números
│  ├─ controls.tsx         NumberField, SelectField, Segmented, Tile
│  ├─ ModeSwitch           navegação entre /imovel e /carro
│  ├─ AdSlot               espaço de anúncio com altura reservada
│  ├─ Faq / JsonLd         conteúdo + dados estruturados
│  └─ SiteHeader / Footer
└─ lib/                    lógica pura, sem React
   ├─ finance.ts           amortização, CET, IOF
   ├─ rates.ts             motor de sugestão de taxa
   ├─ costs.ts             ITBI, IPVA, licenciamento, combustível
   ├─ format.ts            moeda, percentual, prazo por extenso
   ├─ site.ts              configuração de SEO
   └─ usePersistentState   estado no localStorage
scripts/
├─ verify-math.ts          26 checagens contra fórmulas fechadas
└─ screenshots.mjs         regenera as imagens do README
```

**A regra que sustenta tudo:** `lib/` não conhece React. Dá para testar sem montar
componente, e dá para trocar a camada visual inteira sem encostar em cálculo.

---

## 5. Decisões e o porquê

### Rotas separadas em vez de um switch de estado

Foi a decisão de maior impacto. `/imovel` e `/carro` são páginas distintas, com
`title`, `description`, canonical e Open Graph próprios. O switch no topo é um par
de `<Link>`, não um toggle de React.

Um switch client-side daria uma URL só e uma página só para o Google — metade da
superfície de indexação jogada fora. Com rotas separadas, cada calculadora compete
por conjuntos de busca diferentes ("simulador financiamento imobiliário" versus
"quanto custa manter um carro"). A navegação continua instantânea por causa do
prefetch do Next.

**Se alguém propuser unificar em um componente com estado, isso é uma regressão de
SEO, não uma simplificação.**

### Amortização mês a mês, não fórmula fechada

Parece mais caro computacionalmente, mas é o que permite TR, seguros sobre saldo,
aportes extras e as duas estratégias no mesmo motor. Uma fórmula analítica não dá
conta de "amortiza R$ 1.000 todo mês mais R$ 5.000 todo dezembro, mantendo a
parcela original".

### Estratégia de amortização: prazo versus parcela

Em **reduzir prazo**, a prestação de referência congela no valor original do
contrato (`amortFixaSAC` ou `pmt0`), então o aporte extra encurta o contrato. Em
**reduzir parcela**, a prestação é recalculada sobre o saldo restante e o prazo
remanescente.

Reduzir prazo economiza mais porque elimina meses inteiros — com juros, seguros e
tarifas. A diferença é grande e a ferramenta mostra as duas.

### Taxa sugerida em vez de campo em branco

Pedir para o usuário chutar uma taxa é o ponto onde a maioria das calculadoras
falha: quem não sabe a taxa não sabe simular. O motor parte das taxas de mercado
publicadas e aplica ajustes por score, entrada, tipo de renda, relacionamento,
prazo e condição do veículo.

**Cada ajuste é devolvido com rótulo e justificativa**, e a interface mostra a
tabela inteira. Isso é deliberado: o valor da ferramenta é o raciocínio exposto,
não o número. Se você adicionar um fator novo, adicione também a explicação.

O motor tem piso e teto para não produzir absurdos, e uma escala (`scale`) que
amplifica os ajustes no crédito de veículo, muito mais sensível ao risco.

### Regra de idade

Bancos exigem que o contrato termine antes dos **80 anos e 6 meses** do
proponente. `suggestRate` calcula `maxMonths` a partir disso e avisa quando o
prazo pedido estoura o limite. É uma regra real que quase nenhuma calculadora
implementa.

### CSS com tokens, sem framework

Toda cor vive em `:root` no `globals.css`, com os **três** estados de tema: claro
(bare `:root`), `@media (prefers-color-scheme: dark)` guardado por
`:not([data-theme="light"])`, e `:root[data-theme="dark"]`. Nenhum componente
declara hex direto.

Os três estados existem porque o padrão "sistema" não carimba atributo nenhum no
HTML — só o media query separa claro de escuro ali. Uma cor definida apenas dentro
de um bloco `[data-theme]` nunca se aplica nesse estado, e a página renderiza
texto de um tema sobre o fundo do outro.

**Se migrar para Tailwind, mantenha essa disciplina de tokens.** Foi ela que
garantiu que o dark mode não quebrasse.

### Paleta

Verde (`#0B8F6E` claro / `#2BA383` escuro) e laranja (`#C97A2E` / `#C0762F`) para
as duas séries do gráfico. Validada para daltonismo e contraste: separação CVD
ΔE ≈ 10 e contraste ≥ 3:1 contra a superfície nos dois temas. A linha tracejada na
série secundária é codificação redundante — quem não distingue as cores ainda
distingue as linhas.

### Movimento

Sliders com estilo próprio (o controle nativo é o que mais denuncia idade num
formulário), números que transitam ao mudar, View Transitions entre as rotas,
entrada escalonada dos blocos de resultado. Tudo atrás de
`prefers-reduced-motion`.

A animação dos números não é enfeite: arrastar um slider e ver a parcela subindo
mostra a relação entre controle e resultado; um corte seco só mostra o destino.

### Fontes por `<link>`, não `next/font`

`next/font/google` é melhor — ele auto-hospeda as fontes e elimina a conexão
externa. Ficou de fora porque o ambiente onde o projeto foi montado não alcançava
`fonts.googleapis.com` durante o build, e um build que depende de rede externa
falha em CI restrito.

**Num ambiente com rede, vale trocar** — ganho direto de LCP. Está na lista de
pendências.

---

## 6. SEO

O que já está feito:

- Rotas separadas com metadata própria e canonical por página
- JSON-LD `WebApplication`, `FAQPage` e `BreadcrumbList`, renderizados no servidor
- `sitemap.xml` e `robots.txt` gerados em build
- Conteúdo editorial em cada página, com links cruzados entre as três páginas de
  apoio
- Todas as rotas pré-renderizadas: HTML pronto na CDN
- HTML semântico, um `<h1>` por página, `lang="pt-BR"`, skip link
- Espaços de anúncio com altura reservada (CLS é fator de ranqueamento)

**A `/carro` entrega ~10 mil caracteres de texto indexável sem JavaScript** — a
calculadora inteira já vem no HTML inicial. Dá para conferir a qualquer momento:

```bash
curl -s http://localhost:3000/carro | sed 's/<[^>]*>/ /g' | tr -s ' ' | wc -c
```

Por que o conteúdo editorial importa: uma página que é só formulário tem pouco a
ranquear, e o AdSense exige conteúdo próprio relevante para aprovar um site. As
páginas de apoio resolvem os dois problemas de uma vez.

Antes de divulgar:

- [ ] `NEXT_PUBLIC_SITE_URL` com o domínio final
- [ ] Search Console: cadastrar a propriedade e enviar o sitemap
- [ ] Imagens Open Graph por rota (`opengraph-image.tsx`)

---

## 7. Anúncios

`AdSlot` tem `min-height` fixa por formato (`leaderboard` 90px, `rectangle` 250px,
`inline` 120px). Quando o script do AdSense entrar, o anúncio ocupa um espaço que
já existia e o layout não pula.

Para ativar:

1. Script do AdSense no `<head>` de `src/app/layout.tsx`
2. Trocar o conteúdo interno de `AdSlot` pelo `<ins className="adsbygoogle" />`
   com o client ID e o slot

**Não remova a altura mínima ao plugar o script** — é ela que segura o CLS.

---

## 8. Verificação

```bash
npm run verify:math
```

26 checagens contra fórmulas fechadas: parcela da Price, soma de juros da SAC
(`P·i·(n+1)/2`), última parcela da SAC, conservação do principal
(amortizações + extras = principal), CET igual à taxa nominal sem custos, teto de
365 dias do IOF, ordenação entre estratégias de amortização, e agrupamento anual
batendo com o total.

Rode sempre que mexer em `finance.ts`. É barato e pega erro de sinal, de índice e
de arredondamento que passam despercebidos na interface — foi exatamente assim que
um bug de sinal na bisseção do CET apareceu durante o desenvolvimento.

---

## 9. Privacidade

Não há back-end, banco de dados nem analytics de terceiros. Todo cálculo roda no
navegador. O que o usuário digita fica em `localStorage` só para não precisar
redigitar, e some se ele limpar os dados do site.

Isso é uma promessa feita na página `/sobre`. Se um dia entrar analytics ou
qualquer envio de dados, **essa página precisa ser atualizada junto** — e vale
considerar se a promessa não é mais valiosa que a métrica.

---

## 10. Pendências

- [ ] Push inicial para `github.com/Emerson1337/simulaciamento`
- [ ] `NEXT_PUBLIC_SITE_URL` na Vercel ao apontar domínio próprio
- [ ] Imagens Open Graph por rota
- [ ] Enviar o sitemap ao Search Console
- [ ] Trocar `<link>` de fontes por `next/font/google`
- [ ] Reconsiderar o nome do repositório: `simulaciamento` não forma palavra, é
      difícil de lembrar e de digitar. Para uma ferramenta que vive de busca, o
      slug conta. Renomear agora é trivial; depois de indexado, custa.

### Ideias que valem avaliar

- **Comparador lado a lado** — duas simulações na mesma tela (SAC × Price, ou dois
  bancos). É o passo natural de uma calculadora que já expõe o raciocínio.
- **Link compartilhável** — serializar o estado na query string. Além da utilidade,
  gera backlinks.
- **Mais cidades e estados** nas tabelas de `costs.ts`, cada uma virando uma
  landing page com cauda longa ("ITBI em Recife", "IPVA em Goiás").
- **Exportar em PDF** — quem vai negociar com o banco quer levar o número impresso.
- **Consórcio como terceira aba** — mesma estrutura, domínio diferente, e um termo
  de busca enorme no Brasil.

---

## 11. Aviso permanente

A ferramenta não é oferta de crédito nem consultoria financeira, e o rodapé diz
isso. Ao adicionar qualquer coisa que soe como recomendação ("o melhor banco
é...", "você deveria escolher..."), lembre que a ferramenta não conhece a situação
completa de ninguém. O padrão que funciona é o atual: **mostrar os números e o
raciocínio, deixando a decisão com quem lê.**
