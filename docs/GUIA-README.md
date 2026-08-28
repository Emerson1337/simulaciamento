# Guia do README

Como manter o README deste projeto — e, de quebra, um método reaproveitável para
qualquer repositório público.

---

## Regenerar as imagens

O repositório tem um script que refaz todas as capturas nos mesmos
enquadramentos, tamanhos e temas:

```bash
npx playwright install chromium   # só na primeira vez
npm run build && npm start        # num terminal
npm run screenshots               # noutro
```

Saída em `docs/screenshots/`. O script também comprime com `pngquant` se ele
estiver instalado (`brew install pngquant`), o que leva as imagens de ~2,4 MB
para ~800 kB sem diferença visível — relevante num README que carrega sete
delas.

Ele ainda **falha se alguma tela tiver erro de console**, o que transforma a
geração de imagens numa checagem de sanidade da interface.

Para mudar o conjunto de capturas, edite o array `SHOTS` em
`scripts/screenshots.mjs`. Cada item aceita:

| Campo | Para quê |
|---|---|
| `viewport` | tamanho da janela |
| `theme` | `"light"` ou `"dark"` |
| `seed` | grava no `localStorage` antes de fotografar, para montar um cenário |
| `clipTo` | fotografa só um bloco em vez da página inteira |

O `seed` é o truque que faz a captura do gráfico mostrar as duas curvas: sem
amortização extra configurada, só apareceria uma linha.

**Refaça as imagens sempre que mexer na interface.** README com screenshot velho
é pior que README sem screenshot — ele mente.

---

## O que faz um bom README

O README é a página de vendas do repositório. Quem chega decide em quinze
segundos se continua lendo. A ordem abaixo respeita essa realidade: cada seção
responde à próxima pergunta que a pessoa faria.

### 1. Uma frase que diz o que é

Sem preâmbulo, sem "este projeto foi desenvolvido com o objetivo de". Diga o que
a coisa faz e para quem.

> Calculadora gratuita de financiamento imobiliário e de veículo no Brasil — com
> os custos que as simulações de banco costumam deixar de fora.

### 2. Por que existe

Uma ou duas frases sobre o problema. É o que separa um projeto de uma pasta de
código. No nosso caso: a parcela anunciada não é o custo real.

### 3. Uma imagem, imediatamente

Antes de qualquer instrução. A pessoa quer **ver** antes de ler. Use a tela mais
representativa — aqui, a home ou o simulador de imóvel.

### 4. O que ela faz

Lista curta, com verbos. Cada item é uma capacidade, não uma tecnologia. "Simula
SAC e Price com amortização extra" vale mais que "usa React hooks".

### 5. Mais imagens, com contexto

Uma por recurso importante, com uma linha explicando o que olhar. A captura do
gráfico com as duas curvas é a que melhor vende esta ferramenta, porque mostra o
benefício (dezoito anos a menos) em vez do recurso.

Modo claro e escuro lado a lado passa a mensagem de cuidado sem precisar
escrever "damos atenção aos detalhes".

### 6. Como rodar

Bloco de código copiável, do zero ao servidor rodando. Sem passos implícitos.

### 7. Como fazer deploy

Se o projeto é publicável, diga como. Inclua as variáveis de ambiente.

### 8. O resto

Arquitetura, decisões, referências, licença. Quem chegou até aqui está
interessado de verdade e aguenta prosa.

---

## Erros comuns

**Screenshot desatualizado.** O pior de todos, porque destrói a confiança em tudo
mais que o README afirma. É o motivo do script existir.

**Imagem gigante.** Um PNG de 3 MB deixa a página do GitHub lenta. Comprima.

**Badges decorativas.** Uma fileira de badges que ninguém checa é ruído. Badge
boa é a que informa algo verificável: build passando, versão publicada, licença.
Este projeto não tem CI ainda, então não tem badge — quando tiver, cabe uma.

**Tabela de dependências como se fosse conteúdo.** Ninguém escolhe um projeto
pela lista de pacotes. Uma tabela curta de stack basta.

**Escrever "TODO" e deixar.** Se há pendências, elas vão numa seção de roadmap
com caixinhas, não espalhadas no texto.

**Explicar o óbvio e omitir o específico.** Não explique o que é `npm install`.
Explique que o ITBI é municipal e por isso precisa ser conferido na prefeitura.

---

## Específico deste projeto

O README atual já cobre o essencial. Se for melhorar, nesta ordem de retorno:

1. **Um GIF de dez segundos** arrastando o slider de amortização e vendo o gráfico
   se mover. É o momento em que a ferramenta se explica sozinha, e nenhuma imagem
   estática captura isso. O Playwright grava vídeo (`recordVideo` no contexto);
   dá para converter para GIF com `ffmpeg`.

2. **Link para a demo ao vivo no topo**, assim que houver deploy. Uma pessoa
   testar vale mais que dez lerem.

3. **Comparação lado a lado claro/escuro** numa imagem só, montada com `ffmpeg`
   ou num editor. Mais eficiente que duas imagens separadas.

4. **Uma linha de números concretos.** "Um imóvel de R$ 450 mil com R$ 1.200 de
   amortização mensal quita em 12 anos em vez de 30, economizando R$ 384 mil."
   Números fazem o que adjetivos não fazem.

5. **Seção de contribuição**, se quiser ajuda de fora. As tabelas de alíquotas em
   `costs.ts` são o ponto de entrada perfeito: qualquer pessoa consegue conferir o
   ITBI da própria cidade e mandar um PR de uma linha.

---

## Manutenção

Quando mexer na interface:

```bash
npm run verify:math    # a matemática continua correta?
npm run build          # compila e passa no type check?
npm run screenshots    # imagens atualizadas, sem erro de console
```

Três comandos, e o README continua verdadeiro.
