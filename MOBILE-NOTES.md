# Desenvolvimento mobile — notas e dificuldades Apple

**Projeto:** Bia Videomaker · React 19 + Vite
**Atualizado:** 13/12/2026
**Escopo:** experiência mobile (≤900px), com foco em iOS/iPadOS.
**Documento vivo:** este arquivo acumula decisões, medições e pendências. O plano
macro continua em `MOBILE-PLAN.md`.

> **Aviso de escopo:** a validação registrada aqui foi feita em Chrome desktop com
> viewport móvel (390×844, 360×568 e 320×568), não em iPhone físico. O que depende
> de Safari/iOS real está marcado como **pendente de aparelho**.

---

## 1. Estado atual da experiência mobile

- A seção **Tiragens** não usa scroll entre projetos: os três quadros
  (Batismo / Casamento / Mega Help) ficam visíveis na fita.
- O **carretel acompanha a seleção**: ele desliza e para centralizado sobre o
  quadro ativo.
- A **janela dourada** continua marcando o quadro ativo e viaja junto com o
  carretel, na mesma duração e curva.
- O **contador `01 / 03` foi removido do mobile**. No desktop ele permanece como
  leitura do scroll.
- O desktop (>900px) continua com o rolo sticky por scroll; nada mudou lá.
- O passe de 13/12 adicionou **formas suaves** e fechou com uma tipografia
  editorial aprovada: **Instrument Serif** na oferta, nos títulos de seção, na
  linha “Guardar o que passa.” e na capitular do Sobre. Anton permanece no
  wordmark, nos números e nos nomes das tiragens.
- O hero (oferta) e a linha “Guardar o que passa.” usam **BlurText** (React
  Bits + `motion`) para uma revelação de foco.
- O menu mobile (`<dialog>`), o palco 4:3, as fotos responsivas e o 3D sob toque
  continuam como estavam.

---

## 2. Fita dinâmica — como está implementada

Arquivos principais:

- `site/src/components/Works.tsx` — componente `WorksReel`.
- `site/src/styles/site.css` — bloco “Seletor mobile: a própria fita é o menu”.

### Mecânica

1. Cada quadro é um `button` com `role="tab"`, `aria-selected` e
   `aria-controls="works-reel-panel"`.
2. A janela dourada (`.reel-gate`) é posicionada por
   `transform: translate3d(calc(var(--reel-pos) * (100% + gap)), 0, 0)`.
3. O carretel (`.reel-selector-art`) é posicionado por uma medida real:
   - `useLayoutEffect` lê o centro do quadro ativo com
     `getBoundingClientRect()`;
   - grava `--reel-x` em px no `.reel-selector`;
   - o CSS aplica `translate3d(var(--reel-x), 0, 0)`.
4. `ResizeObserver` no seletor + `window.resize` recalculam em mudança de
   largura, orientação ou gutter.
5. Carretel e janela usam **680ms** e
   `cubic-bezier(0.22, 1, 0.36, 1)`; o giro do carretel é `active * 132deg`.
6. Um fio dourado de 8px (`::after`) liga a base do carretel à fita.
7. `prefers-reduced-motion` zera as transições pelo bloco global já existente.

### Medições feitas (Chrome, viewport móvel)

| Largura | Centros dos quadros | Centro do carretel | Diferença |
| --- | --- | --- | --- |
| 390px | 67 / 188 / 309 | 67 / 187 / 309 | ≤ 1px |
| 320px | 55 / 152 / 250 | 55 / 152 / 250 | 0px |
| 360px (resize) | recalculado | recalculado | 0px |
| 390px com texto a 200% | 67 / 188 / 309 | 67 / 188 / 309 | 0px |

- A diferença de 1px em 390 vem de arredondamento subpixel, não de erro de
  layout.
- Redimensionar 320 ↔ 360 ↔ 390 com o terceiro quadro ativo recentraliza sem
  salto perceptível.
- Teclado: setas, Home e End movem foco, seleção, janela e carretel juntos.
- O contador não existe mais no DOM mobile; o desktop mantém `01 / 03`.

### Por que não mover a fita inteira

Mover a fita até centralizar o quadro esconderia um dos nomes — normalmente o
terceiro — e exigiria dois toques para chegar em “Mega Help”. A fita fica
parada, todos os alvos ficam disponíveis, e o **carretel** é o indicador móvel.
É o mesmo princípio de um cabeçote de projetor correndo sobre a película.

---

## 3. Testes já feitos neste passe

- [x] 390×844: clique 01 → 02 → 03 → 01; carretel, janela, giro e detalhe
      sincronizados.
- [x] 320×568 e 360×568: mesmos cliques e recentralização.
- [x] Resize com o quadro 03 ativo; recentralização em < 500ms.
- [x] Teclado: setas, Home e End.
- [x] Texto a 200% em 390px: sem overflow horizontal; carretel centralizado.
- [x] Texto a 200% em 320px: sem overflow horizontal; dock, títulos e nomes da
      fita cabem depois do ajuste por `vw` (ver §5.6).
- [x] 320/390/1280: arcos, pílulas, cápsula do dock e arco do quadro sem gerar
      scroll horizontal visível.
- [x] BlurText do hero e da linha editorial renderiza e revela no scroll.
- [x] Instrument Serif aplicada na oferta, nos títulos de seção, na linha
      editorial e na capitular; wordmark, números e nomes das tiragens seguem
      em Anton.
- [x] 320/390@200%: títulos em Instrument sem overflow; oferta em duas linhas;
      “Guardar o que passa.” quebra em duas linhas centradas a 390px.
- [x] `npm run build` (tsc + Vite) passando.
- [x] Desktop 1280: `.works-roll` intacto, contador `01 / 03` preservado.
- [x] Console sem erros ou warnings no fluxo da fita.
- [ ] iPhone/Safari real.
- [ ] Android intermediário real.

### Lição de teste

Em aba de fundo, o Chrome atrasa transições CSS e callbacks de
`ResizeObserver`. Em um teste automatizado a fita pode parecer “parada” no
resize; com a aba em foco, a recentralização acontece normalmente. **Não
interpretar atraso de aba oculta como bug de layout.**

---

## 4. Matriz Apple — o que o código exige do iOS

Fontes: MDN Browser Compat Data e caniuse, consultados em 12/12/2026. Versões
arredondadas para o primeiro iOS com suporte completo.

| Recurso | Onde usamos | iOS mínimo | Se faltar |
| --- | --- | --- | --- |
| Variáveis CSS | Todo o tema | 9.3 parcial / 10 | Tema inteiro quebra |
| `env(safe-area-inset-*)` | Masthead, dock, folha | 11 | Conteúdo sob notch/home indicator |
| `position: sticky` | Masthead; rolo desktop | 8 | Masthead deixa de fixar |
| `IntersectionObserver` | Revelação por scroll; BlurText | 12.1 | Revelação não dispara (conteúdo fica oculto) |
| `ResizeObserver` | Carretel dinâmico | 13.1 | Carretel não recentraliza no resize |
| `min()/max()/clamp()` | Tipografia e espaçamentos | 13.4 | Tamanhos caem para valor inválido |
| WebP | Fotos responsivas | 14 | Cai para JPG via `<picture>` |
| `gap` em flexbox | Dock, fita, grades | 14.5 | Espaçamentos colapsam |
| `aspect-ratio` | Palco 4:3 | 15 | Palco perde a proporção |
| `<dialog>` | Menu mobile e diálogo de vídeo | 15.4 | Menu não abre |
| `:has()` | Esconder dock com diálogo aberto | 15.4 | Dock fica atrás do modal |
| `dvh` / `svh` | Altura do rolo, folha, diálogos | 15.4 | Altura errada com a barra do Safari |
| `scroll-behavior: smooth` | Desktop | 15.4 | Salto seco (não quebra) |
| `loading="lazy"` | Fotos | 15.4 | Todas carregam de uma vez |
| `:focus-visible` | Foco de teclado | 15.4 | Foco imprevisível |
| `overflow: clip` | `body` | 16 | Cai para `overflow-x: hidden` |
| `overscroll-behavior` | Diálogos | 16 (parcial) | Borracha do fundo pode vazar |
| `color-mix()` | Tokens de borda, fundos, janela | **16.2** | Bordas/fundos podem sumir (ver §5.1) |
| `backdrop-filter` | Blur do masthead | -webkit- 9 / sem prefixo 18 | Sem blur; no mobile já desligamos |

### Pisos práticos

- **iOS 18:** suporte completo ao que existe hoje.
- **iOS 16.2–17.x:** completo, exceto o blur sem prefixo em iPad com trackpad
  (perda cosmética).
- **iOS 15.4–16.1:** funcional, mas **sem `color-mix()`** — o site perde
  fios, bordas e alguns fundos. Precisa de fallback antes de prometer suporte.
- **iOS 15.0–15.3:** menu mobile e diálogos quebram (`<dialog>`/`:has`/`dvh`).
- **Abaixo de 15:** não suportado de verdade (aspect-ratio, WebP, flex gap).

**Decisão pendente:** declarar o piso oficial. Recomendação: **iOS 16.2+** para
o visual completo; se a Bia precisar de iOS 15, abrir uma frente só para
substituir `color-mix()` e criar fallback de `<dialog>`.

---

## 5. Dificuldades práticas no iOS/iPadOS

### 5.1 `color-mix()` é o maior risco de fidelidade

O tema usa `color-mix()` em 21 pontos, incluindo os tokens globais `--rule` e
`--rule-soft`. Em iOS 15.4–16.1, a declaração inteira fica inválida:

- bordas de seção, fita, cartões e rodapé podem desaparecer;
- fundos translúcidos podem ficar transparentes;
- a janela dourada mantém o fundo sólido, mas o halo e as bordas finas somem.

**Plano sugerido:** congelar os valores críticos em `rgba()`/hex e usar
`@supports (color: color-mix(in srgb, red 50%, blue))` apenas para refinamentos.
Não é um ajuste de uma linha: são 21 usos e alguns tokens.

### 5.2 Barra de endereço, `100vh` e teclado

- `100vh` no iOS é instável com a barra do Safari recolhendo. O projeto usa
  `100svh` no rolo desktop e `dvh` em diálogos; o mobile não depende de altura
  de viewport para a fita.
- Com teclado aberto (formulários futuros), usar `visualViewport`/`dvh`, não
  `innerHeight`.
- A fita mede **largura**, não altura; a barra do Safari não afeta o carretel.

### 5.3 Safe areas e notch

- `viewport-fit=cover` está ativo; topo e base usam
  `env(safe-area-inset-*)`.
- **Laterais não usam `safe-area-inset-left/right`.** Em iPhone com notch na
  horizontal, a fita full-bleed e o dock podem invadir o recorte. Pendente para
  o passe Apple.
- A fita é full-bleed de propósito; qualquer padding lateral de safe area deve
  entrar só no conteúdo (rótulos), não no fundo.

### 5.4 `overflow: clip` e o fallback `hidden`

- iOS 16+ usa `overflow-x: clip` no `body`, que recorta sem criar contêiner de
  scroll.
- Em iOS 15, o fallback é `overflow-x: hidden`. Isso pode transformar o `body`
  em contêiner de scroll e bagunçar `position: sticky` (masthead) e barras
  fixas. **Testar em iOS 15 real antes de prometer suporte.**

### 5.5 `<dialog>` no Safari

- Só existe a partir do iOS 15.4. Antes disso, menu e diálogo de vídeo não
  abrem.
- iPhone não tem tecla Esc: o fechamento depende do botão “×” e do toque no
  backdrop; conferir ambos.
- Safari já teve bugs de scroll do fundo com `showModal`; `overscroll-behavior:
  contain` só ajuda no iOS 16+. Testar a borracha do fundo.
- O dock some com `body:has(dialog[open])`; em iOS <15.4 ele ficaria atrás do
  modal. Outro motivo para o piso 15.4+.
- VoiceOver: conferir ordem de foco, retorno ao botão que abriu e leitura dos
  rótulos da fita.

### 5.6 Texto grande, zoom e Dynamic Type

- Teste de 200% em 390px passa. Em 320px, a versão anterior estourava no dock e
  no cabeçalho de Trabalhos; em 13/12/2026 isso foi **mitigado**:
  - o dock usa fonte limitada por `vw` e os três rótulos cabem sem corte;
  - títulos display usam `min()` com `vw` no mobile, sem criar overflow;
  - os nomes da fita usam `min(1.0625rem, 4.2vw)` e cabem em uma linha;
  - `-webkit-text-size-adjust: 100%` foi aplicado no `html`.
- A causa original inclui `--gutter: clamp(1.25rem, 4vw, 3rem)`: com root em
  32px, o mínimo vira 40px de cada lado, encolhendo o conteúdo.
- **Trade-off assumido:** para caber a 320px com texto a 200%, o outline do
  wordmark, os nomes da fita e os rótulos do dock não escalam 200%. A leitura
  continua possível, mas precisa ser conferida em iPhone real.
- Texto do sistema (Dynamic Type) não escala `rem` sozinho; o que escala é o
  zoom de página do Safari. O teste de 200% simula esse zoom.
- Na fita, os nomes quebram em vez de truncar; o índice é decorativo
  (`aria-hidden`) e fica em 10px fixos.

### 5.7 Toque, hover e foco

- `@media (hover: none)` evita hover preso; `touch-action: manipulation` remove
  atraso de toque e duplo-toque de zoom.
- Safari emula `:hover` no toque; qualquer efeito só de hover precisa de
  fallback de `:active`.
- `:focus-visible` só a partir do iOS 15.4; abaixo, o foco pode aparecer em
  toques.
- Alvos de 44px já estão aplicados; a fita tem 58px de altura.

### 5.8 Imagens vindas de iPhone (HEIC)

- O gerador `scripts/make-photo-variants.py` aceita JPG/PNG/WebP e já aplica
  `ImageOps.exif_transpose` (orientação corrigida).
- **HEIC não é aceito pelo Pillow padrão.** Fotos enviadas pela Bia direto do
  iPhone provavelmente chegam em HEIC. Opções:
  1. exportar em JPG antes de rodar o script; ou
  2. instalar `pillow-heif` e registrar o opener no script.
- Navegadores fora do Safari não exibem HEIC; o site deve sempre publicar
  JPG/WebP. Safari exibe HEIC, mas isso não resolve o build.

### 5.9 WebGL / iPhone 3D

- Montagem sob toque no mobile/coarse; `dpr` limitado a 1.25; render pausado
  fora da viewport; sem parallax de ponteiro.
- iOS pode perder o contexto WebGL ao trocar de app/aba e em Modo de Baixo
  Consumo. Testar reentrada na seção e memória em iPhone mais antigo.
- O canvas usa `antialias: true`; se houver engasgo em aparelho modesto, medir
  antes de desligar (custo visual x ganho).
- Evitar `filter`/`backdrop-filter` em ancestrais do canvas.

### 5.10 Vídeo e Fase 3 (reel/player real)

Ainda não há vídeo publicado, mas o pipeline precisa nascer com as regras da
Apple:

- autoplay só com `muted` + `playsinline` + gesto do usuário; Modo de Baixo
  Consumo bloqueia autoplay mesmo assim;
- iPhone não oferece Fullscreen API para elementos; o vídeo usa o player
  nativo;
- Safari prefere H.264/AAC em MP4; HEVC só toca em aparelhos compatíveis;
  HLS é o caminho para streaming adaptativo;
- definir `poster`, `preload="metadata"`, legendas e pausa ao sair da tela;
- áudio de visualizações/3D exige desbloqueio por gesto (`AudioContext`);
- PiP e Media Session têm suporte parcial; testar antes de prometer.

### 5.11 Fontes e primeiro paint

- Fontes são auto-hospedadas em WOFF2, com `font-display: swap`. iOS suporta
  WOFF2 desde o iOS 10.
- A troca de fonte pode deslocar o texto, mas não os centros da fita: os três
  quadros têm a mesma largura por flex.
- O carretel é medido em `useLayoutEffect`, antes da pintura; não deve haver
  salto inicial. Conferir em Safari real com cache frio.

### 5.12 Links de contato

- O Instagram abre o app quando instalado (universal link) e o site quando não.
  `target="_blank"` + `rel="noopener noreferrer"` já estão aplicados.
- Quando o WhatsApp entrar, `wa.me` segue a mesma lógica de app/web; nenhum
  número deve ser inventado no protótipo.

### 5.13 BlurText e animação editorial

- O hero (oferta) e a linha “Guardar o que passa.” usam **BlurText**, componente
  do React Bits, via `motion`. O efeito é `filter: blur()` + opacidade + leve
  escala, disparado no load ou quando a linha entra na viewport.
- O componente usa `IntersectionObserver` (iOS 12.1+) e
  `MotionConfig reducedMotion="user"`; com movimento reduzido, o texto não
  executa a coreografia.
- Custo assumido: o `motion` entrou no bundle principal (~44 kB gzip a mais).
  Se o iPhone modesto engasgar na entrada, o próximo passo é trocar por uma
  variante `LazyMotion`/`m` ou por um reveal só de CSS.
- `filter: blur()` fica restrito ao texto durante a entrada; não deve ser
  colocado em ancestrais do canvas 3D.
- O BlurText usa um `<p>`; por isso não foi aplicado dentro do `<h1>`.
- Testar no Safari real: texto sem salto e animação sem atraso perceptível.

### 5.14 Instrument Serif — o acento editorial

- Aprovada em 13/12/2026 na prova `design/tipografia-canvas.html` (direção B),
  com escopo **acentos + títulos**. Entra na oferta, nos títulos de seção, na
  linha editorial e na capitular do Sobre; não entra no corpo, nos dados nem
  no wordmark.
- Auto-hospedada em `site/public/fonts/` (normal e itálico, subset latin,
  ~21 kB cada). O itálico real é usado só em “Guardar o que passa.”; nada de
  oblique sintético.
- O wordmark, os números de processo, os nomes das tiragens e o cartão de
  contato continuam em Anton. Familjen e Spline não mudaram.
- Os títulos perderam a caixa alta e o tracking do Anton; no mobile usam
  `min()` com `vw` para caber a 320px e a 200% de texto.
- A oferta quebra em “Um material.” / “Três formatos.” (`max-width` em `ch`);
  a linha editorial quebra em duas linhas centralizadas a 390px.
- Custo: dois arquivos de fonte (~43 kB no total), sem JS adicional. A fonte
  só é baixada porque esses textos existem na primeira tela.
- Pendente de aparelho: conferir se o traço fino não “desaparece” com brilho
  alto e se o itálico mantém a leitura no Safari.

---

## 6. Pendências priorizadas para o passe Apple

**P0 — decisão e fidelidade**

- [ ] Declarar piso oficial: iOS 16.2+ (recomendado) ou 15.4+ com fallbacks.
- [ ] Se 15.4+: substituir os 21 `color-mix()` críticos por `rgba()`/hex com
      `@supports`, começando por `--rule`, `--rule-soft` e fundos da fita.
- [ ] Testar em iPhone real: Safari, 390×844 e 320×568, com barra dinâmica.

**P1 – correções prováveis**

- [x] 200% de texto em 320px: mitigado com fontes limitadas por `vw`; falta
      validar leitura em iPhone real.
- [ ] Safe areas laterais em paisagem (notch).
- [ ] Scroll do fundo e foco do `<dialog>` no Safari/VoiceOver.
- [ ] HEIC no gerador de fotos (`pillow-heif` ou export JPG).
- [x] `-webkit-text-size-adjust: 100%` aplicado; conferir impacto em Dynamic
      Type no aparelho.

**P2 – performance e acabamento**

- [ ] Medir o custo do `filter: drop-shadow` no carretel em iPhone modesto;
      se engasgar, separar o filtro do elemento transformado.
- [ ] Medir o `motion`/BlurText no bundle principal (~44 kB gzip) e o custo do
      blur na entrada do hero em iPhone modesto. Se pesar, migrar para
      `LazyMotion`/`m` ou reveal só de CSS.
- [ ] Conferir WebGL em Low Power Mode e reentrada na seção.
- [ ] Conferir seleção real de `srcset` (480/900/1200) no Safari.

**P3 — Fase 3**

- [ ] Player com `playsinline`, poster, legenda e pausa fora da tela.
- [ ] Escolher MP4/H.264 como base e HLS se houver reel longo.
- [ ] Testar autoplay bloqueado, fullscreen nativo e rotação.

---

## 7. Checklist de aparelho real

### iPhone (Safari)

- [ ] 390×844 e 320×568; retrato e paisagem.
- [ ] Barra do Safari expandida/recolhida; rolar até Trabalhos e trocar a fita.
- [ ] Clicar 01 → 03 → 01; conferir carretel centralizado e janela dourada.
- [ ] Girar o aparelho com o quadro 03 ativo; conferir recentralização.
- [ ] Zoom de página em 200%; conferir fita, dock e cabeçalho.
- [ ] Conferir o BlurText do hero e da linha editorial no scroll e com
      movimento reduzido.
- [ ] Modo de Baixo Consumo: 3D, autoplay futuro e transições.
- [ ] Movimento reduzido ativado no sistema.
- [ ] VoiceOver no menu e na fita.
- [ ] Notch/home indicator: topo, base e laterais.
- [ ] Abrir Instagram pela CTA e voltar ao site.
- [ ] Testar em iOS 15.4, 16.2 e 17/18 se possível.

### Android intermediário

- [ ] Chrome, 360×800, 200% de texto.
- [ ] Rolagem da fita, 3D sob toque e fotos WebP.

### Registrar no fim

- Aparelho, versão de OS/navegador, o que passou, o que falhou e evidência
  (print/vídeo). Atualizar as pendências acima.

---

## 8. Registro de desenvolvimento

### 12/12/2026 — carretel dinâmico

- Implementado o carretel que acompanha o quadro ativo por medição real
  (`useLayoutEffect` + `ResizeObserver`), com `transform` e a mesma curva da
  janela dourada.
- Contador `01 / 03` removido **apenas no mobile**; desktop preservado.
- Fio dourado de 8px conectando carretel e fita.
- Testes em 390/360/320, resize, teclado, 200% em 390 e build.
- Documentadas as dificuldades Apple e a matriz de suporte acima.

### 13/12/2026 — formas suaves + BlurText + Instrument Serif

- Adicionados arcos finos no hero e atrás do quadro de trabalho, traço dourado
  desenhado sob a oferta, pílulas em metadados/seletor/selos, cartão de contato
  com canto assimétrico e dock mobile em cápsula de papel.
- **BlurText** (React Bits + `motion`) no hero e em “Guardar o que passa.”.
- **Instrument Serif** aprovada na prova tipográfica (direção B) e aplicada na
  oferta, nos títulos, na linha editorial e na capitular; Anton preservado no
  wordmark, nos números e nos nomes das tiragens.
- 200% em 320px: sem overflow; títulos e oferta limitados por `vw`, linha
  editorial quebra em duas linhas.
- Carretel continua centralizando: 390 → 02/03 com diferença 0px; 320 com o
  quadro 01 ativo recentraliza em 55.
- Desktop 1280 sem overflow horizontal; `.works-roll` e contador preservados.
- Build (`tsc --noEmit` + Vite) passando; console sem erros novos.
- Custo registrado: `motion` no bundle principal (+~44 kB gzip) e ~43 kB de
  fontes da Instrument. Reavaliar em aparelho real.

### Pendente de registro

- Teste em aparelho real.
- Decisão sobre piso iOS e fallback de `color-mix()`.
- Validar o BlurText, a Instrument Serif e a leitura do dock a 200% em
  iPhone/Safari.
