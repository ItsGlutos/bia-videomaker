# Bia Videomaker — site

Página única de portfólio, em React 19 + Vite, com um servidor Node sem dependências para produção. A direção visual é **Três Passes**: serigrafia em camadas sobre papel, com a paleta amarelo + marsala dos `design-tokens/`.

## Rodar

```bash
cd site
npm install
npm run dev
```

Abre em `http://localhost:5173`.

Produção:

```bash
npm run build
npm start          # serve dist/ em http://127.0.0.1:3000
```

`PORT` e `HOST` podem ser definidos por variável de ambiente. O servidor expõe `GET /api/health`.

## Estrutura

```
site/
├─ public/
│  ├─ fonts/            Anton, Instrument Serif, Familjen Grotesk e Spline Sans Mono (auto-hospedadas)
│  ├─ stills/           três quadros de demonstração (SVG) das tiragens
│  └─ favicon.svg
├─ scripts/
│  └─ make-photo-variants.py   variantes responsivas das fotos (JPG + WebP)
├─ src/
│  ├─ assets/bia/       fotos reais da Bia + variantes geradas
│  ├─ components/       Masthead, MobileDock, Opening, About, PortraitStack, PostProduction, Works, Process, Contact, BlurText
│  ├─ components/tool/  iPhone 12 branco em React Three Fiber
│  ├─ lib/hooks.ts      rolo por scroll, revelação, in-view e movimento reduzido
│  ├─ styles/site.css   sistema visual completo
│  ├─ content.ts        TODO o texto, links e dados editáveis
│  └─ App.tsx
└─ server.mjs           servidor Node estático + /api/health
```

## Editar conteúdo

Quase tudo vive em `src/content.ts`:

- `site` — nome, nascimento, idade calculada, cidade, ano, oferta, **número do WhatsApp** e mensagem pré-preenchida.
- `bio` — dois parágrafos da seção Sobre.
- `facts` — a grade de dados.
- `works` — as tiragens. `demo: true` mantém o selo de demonstração.
- `process` — as quatro etapas.

### Idade

`site.birthDate` guarda o nascimento em ISO (`2006-11-09`). `site.age` é
calculado por `ageFrom()` a cada carregamento, e `bio`/`facts` consomem esse
valor. Não edite a idade à mão: troque apenas a data de nascimento.

### WhatsApp e contato

O protótipo ainda não tem número de WhatsApp. Enquanto `site.whatsappPhone` for
`null`, **todas as CTAs principais abrem o Instagram** (`site.instagram.url`):
topo, abertura, barra mobile e bloco de contato. Nada de "número a confirmar" no
caminho da conversa.

Para ligar o WhatsApp, preencha só os dígitos, com DDI e DDD:

```ts
whatsappPhone: "5511999999999",
```

A partir daí, `contactHref()` e `contactLabel()` passam a apontar para
`wa.me/...` com a mensagem de `whatsappMessage`, e o bloco de contato troca o
cartão do Instagram pelo do WhatsApp. Nenhum número é inventado.

### Fotos da Bia

Salve as fotos base em `src/assets/bia/`, em ordem alfabética:

```
bia-01.jpg   retrato principal
bia-02.jpg   registro espontâneo
bia-03.jpg   terceira foto
```

Depois gere as variantes responsivas (480/900/1200 px, JPG + WebP):

```bash
python scripts/make-photo-variants.py   # no macOS/Linux, use python3
```

O site importa apenas os arquivos `bia-01-480.*`, `bia-01-900.*` etc.; a foto
base fica como fonte e não é baixada pela página. `PortraitStack` usa `srcset`,
`sizes` e dimensões explícitas para escolher a versão certa sem layout shift.

Formatos de entrada: jpg, jpeg, png e webp. Sem fotos, a página mostra um
retrato tipográfico com o monograma — intencional, sem banco de imagem genérico.

### Trabalhos e mídia

A seção "Tiragens" é um rolo de filme: uma faixa alta prende a tela e desenrola
a película na horizontal conforme o scroll. Cada quadro ativo troca o projeto
abaixo — mídia à esquerda, relato à direita.

Os três projetos atuais (**Batismo**, **Casamento** e **Mega Help**) são
**provas de demonstração**: os quadros são estudos gráficos em SVG e os resumos
são textos de exemplo, não relatos de trabalhos entregues. Quando o acervo real
chegar:

1. Troque `still` pelos arquivos reais (ou vídeos/pôsteres).
2. Atualize `title`, `kind`, `line`, `notes`, `alt` e `demo: false`.
3. Só então o botão de play aparece; o diálogo atual ainda é um aviso, não um player.

Enquanto `demo: true`, **não há botão de play**: o quadro é uma prova gráfica,
não um vídeo que promete tocar. O selo "Demonstração" continua visível e a nota
da seção explica o estado.

O rolo só monta em telas com mais de 900px e sem `prefers-reduced-motion`. Abaixo
disso, a seção vira uma **fita selecionável**: os três quadros (Batismo,
Casamento, Mega Help) ficam visíveis na faixa perfurada; ao tocar em um deles, o
carretel desliza e para **centralizado sobre o quadro ativo**, a janela dourada
acompanha na mesma animação e só o projeto escolhido aparece abaixo. Tocar em
outro quadro faz o caminho inverso. A fita também responde às setas, Home e End,
e não exige scroll entre as tiragens. O contador `01 / 03` existe apenas no
desktop.

Com movimento reduzido no desktop, a lista empilhada continua como alternativa
ao rolo; no mobile, a fita funciona sem as animações.

Decisões de mobile e as dificuldades de iOS/Safari estão em
[`../MOBILE-NOTES.md`](../MOBILE-NOTES.md).

Para conferir o rolo no lugar, role a seção "Tiragens" em
`http://localhost:5173`; os quadros também são botões e levam ao projeto
correspondente.

### Ordem e navegação no mobile

Abaixo de 760px, a ordem das seções muda para colocar o trabalho antes da
biografia: Abertura → Trabalhos → Sobre → Pós → Processo → Contato. A ordem do
desktop continua Abertura → Sobre → Pós → Trabalhos → Processo → Contato.

Uma cápsula fixa no rodapé (`MobileDock`) oferece **Trabalhos**, **Menu** (folha
com as cinco seções) e **Falar** (canal de contato real). Ela some quando um
`<dialog>` está aberto, respeita `safe-area-inset-bottom` e não cobre o rodapé.

O seletor de formato usa um palco de proporção fixa (4:3) no mobile: 16:9, 1:1 e
9:16 mudam dentro da mesma área, sem empurrar o conteúdo abaixo.

O iPhone 3D só é montado depois de um toque em "Ver em 3D" no mobile; a versão
estática é o fallback. Quando montado, o `dpr` é limitado e o loop pausa fora da
viewport. No desktop ele continua automático.

## Espaços para animação

Elementos marcados com `<MotionSlot>` são áreas reservadas para animação ou quebra de padrão:

- `hero-passes` — os três passes encaixando no registro.
- `post-tool` — o iPhone 12 branco em 3D, flutuando na diagonal.
- `process-diagram` — o diagrama "uma diária → três saídas", inclinado.
- `about-pull` — a linha editorial em tamanho grande (BlurText).
- `contact-panel` — o bloco de contato.

Abra `http://localhost:5173/?slots=1` para ver todos os slots com contorno e etiqueta. O movimento de encaixe já está implementado e respeita `prefers-reduced-motion`.

## Acessibilidade

- Um `h1`, seções com `aria-labelledby`, skip link.
- Seletor de formato é um `tablist` com setas, Home e End.
- O rolo do desktop é navegável por teclado: cada quadro é um botão com `aria-current` e leva ao projeto. No mobile, a fita é um `tablist` com setas, Home e End; só o quadro ativo entra na ordem de tabulação.
- Diálogo nativo `<dialog>` com foco gerenciado; a folha de menu mobile usa o mesmo mecanismo e devolve o foco ao botão.
- Marcas de registro e imagens decorativas com `aria-hidden`; o detalhe ativo tem título próprio.
- WCAG 2.2 AA de contraste nos pares usados; foco visível.
- Alvos de toque do mobile com pelo menos 44px de altura (topo, abas, links, menu, dock e fechar).
- Movimento reduzido desliga transições; no desktop, troca o rolo pela lista empilhada, e no mobile mantém a fita sem animação.
- No mobile, o grão fixo e o blur do masthead são desligados para reduzir custo de composição.

## Formas, tipografia e movimento

O sistema gráfico ganhou uma camada mais macia e, em 13/12/2026, um acento
editorial aprovado na prova `design/tipografia-canvas.html`:

- **Instrument Serif** na oferta, nos títulos de seção e na linha “Guardar o
  que passa.”; o itálico é usado só na linha editorial.
- Anton permanece no wordmark, nos números de processo, nos nomes das tiragens
  e no cartão de contato — a serifa entra como voz, não como nova identidade.
- Familjen Grotesk e Spline Sans Mono continuam no corpo e nos dados.

A camada macia veio antes da troca tipográfica:

- arcos finos de “camarim” no hero e atrás dos quadros de trabalho;
- traço dourado desenhado à mão sob a oferta;
- pílulas em metadados, seletor de formato, selos e CTAs;
- cartão de contato com canto assimétrico e seta em círculo;
- dock mobile em cápsula de papel, centralizado, com largura máxima de 560px.

O hero e a linha “Guardar o que passa.” usam **BlurText** (React Bits, via
`motion`) para uma revelação de foco suave. O componente e o CSS global
respeitam `prefers-reduced-motion`. O custo é conhecido: `motion` adiciona
~44 kB gzip ao bundle principal; a Instrument Serif acrescenta dois arquivos
woff2 de ~21 kB cada (normal e itálico).

## Direção

- **Tipografia:** Anton (wordmark e números), Instrument Serif (oferta, títulos e linha editorial), Familjen Grotesk (texto), Spline Sans Mono (dados de registro).
- **Cor:** tokens de `../design-tokens/tokens.css`, forçados no tema claro (`data-theme="light"`).
- **Imagens:** SVG com textura de grão e sobreposição `multiply`; sem fotos de banco.
