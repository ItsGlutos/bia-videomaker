# Plano de melhorias — experiência mobile

**Projeto:** Bia Videomaker · site React + Vite
**Data da auditoria:** 12/12/2026
**Escopo:** experiência mobile do site atual (o desktop fica como referência e não deve regredir)

> **Status (13/12/2026):** o protótipo segue sem WhatsApp — decisão de produto.
> Por isso a CTA primária usa o Instagram, que já existe. As Fases 0 e 1 estão
> implementadas; a Fase 2 entrou inteira (toque, leitura, composição, performance
> e a fita selecionável do mobile, agora com carretel dinâmico). O passe de
> 13/12 adicionou formas suaves, BlurText (React Bits) e a Instrument Serif
> aprovada para oferta, títulos e linha editorial (Anton preservado no wordmark
> e nos números). A Fase 3 depende do
> acervo real (reel e vídeos). A ordem mobile escolhida foi a **A** (Trabalhos
> antes de Sobre), com a ordem do desktop preservada. As dificuldades de
> iOS/Safari e a matriz de suporte estão em `MOBILE-NOTES.md`.

---

## 1. Resumo executivo

O site já tem uma direção forte e um mobile funcional: a primeira tela entrega nome, oferta e CTA sem corte; as tiragens viram lista empilhada abaixo de 900px; não há scroll horizontal em 320, 360, 390 ou 414px; e movimento reduzido é respeitado. A base está boa.

O que impede o mobile de cumprir o próprio produto hoje:

1. **O caminho de conversão termina num cartão sem ação.** Com `whatsappPhone: null`, "Quero conversar", "Contato" e a CTA final levam a "Número a confirmar". Quem chega do Instagram não tem como falar com a Bia.
2. **O trabalho aparece tarde.** Em 390×844, a seção "Tiragens" começa a 3.391px (~4 telas) e a página tem 8.576px (~10 telas). O Sobre (1.408px) e a Pós-produção (983px) vêm antes do que o visitante veio ver.
3. **Faltam navegação e alvos de toque no polegar.** A navegação some em ≤760px sem substituto; 6 controles medem menos de 44px de altura; o seletor de formato reflui a página em ~217px a cada toque.

**Três primeiros movimentos** (Fase 0, alto impacto e baixo esforço):

- ligar a CTA a um canal real (WhatsApp ou, enquanto o número não existe, DM do Instagram);
- colocar um trabalho visível nas primeiras 2 telas;
- trocar o botão de play que hoje abre um pedido de desculpas por um destino real.

---

## 2. Como foi avaliado

- Build de produção (`npm run build`) para medir pesos reais: JS principal 259,80 kB (80,31 kB gzip), CSS 43,00 kB (9,97 kB gzip), ToolStage 987,92 kB (266,08 kB gzip), fotos 894 kB.
- Viewport emulado em Chromium a **320×568, 360×740, 390×844, 414×896**, com medição de posições, alturas, larguras, alvos de toque, overflow horizontal e reflow ao trocar formatos.
- Leitura do código de `App.tsx`, `Masthead.tsx`, `Opening.tsx`, `Works.tsx`, `ToolSlot.tsx`, `ToolStage.tsx`, `PortraitStack.tsx`, `Contact.tsx`, `content.ts` e `site.css`.
- Limite: as medições foram feitas em viewport emulado, não em aparelho físico. A validação final precisa passar por iPhone real (Safari) e Android intermediário.

---

## 3. O que já está funcionando (não mexer)

- **Primeira tela:** a 390×844, H1, oferta e CTA primária aparecem antes da dobra; CTA em `y≈490`.
- **Identidade:** tipografia, papel, serigrafia e tokens amarelo/marsala estão consistentes; o mobile não parece uma versão "pobre" do desktop.
- **Tiragens no mobile:** o rolo sticky dá lugar a uma fita selecionável com os três quadros visíveis, janela dourada que desliza e um projeto por vez; o seletor de formato continua por tiragem. No desktop com movimento reduzido, a lista empilhada permanece.
- **Sem overflow horizontal** em 320/360/390/414.
- **Movimento reduzido** desliga revelações, rotação do carretel e arraste 3D.
- **Acessibilidade de base:** `lang`, um `h1`, seções rotuladas, skip link, `tablist` com teclado, `<dialog>` nativo, imagens decorativas com `aria-hidden`, foco visível.
- **Honestidade de conteúdo:** nada de depoimento ou cliente inventado; o estado demo é explícito.

---

## 4. Diagnóstico priorizado

| ID | Achado | Evidência (mobile) | Impacto |
| --- | --- | --- | --- |
| P0-1 | CTA principal termina em cartão sem ação | `whatsappPhone: null` → CTA para `#contato`; cartão "Número a confirmar"; CTA em `y≈490` leva a `y≈7.700` | Visitante não consegue converter |
| P0-2 | Trabalho depois de 4 telas | Tiragens em `y=3.391`; Sobre 1.408px + Pós 983px antes | Quem vem do Instagram desiste antes de ver o trabalho |
| P0-3 | Play abre "O vídeo ainda não foi adicionado" | Diálogo demo; só o botão de 64px é clicável, não a imagem | Controle que promete vídeo e entrega desculpa |
| P1-1 | Navegação some no mobile | `.masthead-nav { display:none }` em ≤760px; página de 8.576px | 5 seções só por rolagem |
| P1-2 | Seletor de formato reflui a página | 16:9 = 335×188 → 9:16 = 228×405; +~217px no cartão; barra de abas se desloca | Toque "empurra" o conteúdo e desorienta |
| P1-3 | 3D carrega sempre e anima para sempre | Chunk 266 kB gzip / 988 kB; monta a 240px de distância; `frameloop="always"`, `dpr` até 1,75, `pointermove` global | Custo de rede, bateria e jank em Android intermediário |
| P1-4 | Fotos sem versão responsiva | 154,84 + 173,11 + **566,34 kB**; `bia-03` é 1500×2000 para um slot de ~273px | Peso desnecessário em 4G |
| P1-5 | Sem safe area / altura dinâmica | `viewport` sem `viewport-fit=cover`; diálogo em `90vh` (não `dvh`); sem `env(safe-area-inset-*)` | Corte em iPhone com notch/barra e em landscape |
| P2-1 | Alvos de toque pequenos | CTA do topo 37px; abas de formato 27px; fechar diálogo 36px; "Ver as tiragens" 20px; "Role" 31px; "Voltar ao topo" 14px | Erros de toque e fadiga |
| P2-2 | Microtipografia abaixo do confortável | Selos e legendas em 8–9px (`0.5rem`/`0.5625rem`), caixa alta com tracking | Leitura ruim no celular |
| P2-3 | Custo de composição em scroll | Grão fixo com `mix-blend-mode: multiply` em tela cheia + blur no masthead sticky | Scroll menos fluido em aparelho modesto |
| P2-4 | Repetição e ruído no cartão | "Tiragem 01" aparece na faixa, no kicker e no título; legenda "9:16 · vertical" quebra em duas linhas no diagrama | Página fica mais longa e mais densa que o necessário |
| P2-5 | Saltos longos com smooth scroll | "Voltar ao topo" a partir de 8.500px com `scroll-behavior: smooth` | Animação longa e travada |
| P3 | Acervo real inexistente | Sem reel, vídeos, pôsteres ou cases | O produto só se completa quando o material chegar |

> Os itens P0 são bloqueadores de lançamento. P1 tira o mobile do "aceitável" e o leva a "bom". P2 é polimento. P3 depende de conteúdo.

---

## 5. Plano por fase

### Fase 0 — Desbloquear a conversão (P0)

#### 0.1 Canal real na CTA principal `P0-1`
**Problema:** as três entradas de contato apontam para um cartão que só informa que o número não foi confirmado.
**Ação:**
- Caminho preferencial: preencher `site.whatsappPhone` em `content.ts` (só dígitos, DDI+DDD). A CTA passa a abrir `wa.me` com a mensagem já existente.
- Enquanto o número não existir: usar o Instagram, que **já funciona**, como canal primário — "Falar no Instagram" apontando para o perfil atual (`https://www.instagram.com/eubiancarangell/`). O cartão "número a confirmar" deixa de ser CTA e vira informação secundária (ou sai).
- Opcional: link de DM direta (`https://ig.me/m/eubiancarangell`) — validar no aparelho antes de publicar.
**Aceite:**
- Nenhuma CTA termina em card sem ação.
- A CTA primária abre uma conversa real em 1 toque, com `target="_blank"` e `rel="noopener noreferrer"`.
- O rótulo reflete o destino ("Falar no WhatsApp" ou "Falar no Instagram"), sem genéricos.
**Onde:** `site/src/content.ts`, `Opening.tsx`, `Masthead.tsx`, `Contact.tsx`.
**Esforço:** baixo (conteúdo) / médio (fallback de layout).

#### 0.2 Trabalho nas primeiras 2 telas `P0-2`
**Problema:** a ordem mobile é Abertura → Sobre → Pós → Trabalhos. O primeiro trabalho aparece a ~4 telas.
**Ação (escolher uma):**
- **A — Reordenar só no mobile:** Abertura → Trabalhos → Sobre → Pós → Processo → Contato. Mantém a ordem desktop. Implementar com `order` em um `main` flex no breakpoint (ou ordem de render por `matchMedia`).
- **B — Teaser sem mexer na ordem (recomendada se o cliente quiser manter o Sobre cedo):** logo após a abertura, uma faixa com 1–3 quadros das tiragens + "Ver as 3 tiragens". O Sobre continua na sequência.
**Aceite:**
- Um quadro de trabalho visível até 1,5 tela de rolagem após a abertura (≤~1.700px em 390×844).
- A ordem desktop não muda visualmente.
- Nenhum link de âncora quebra (Sobre, Pós, Trabalhos, Processo, Contato).
**Onde:** `App.tsx`, `Opening.tsx` (teaser), `Works.tsx`, `site.css`.
**Esforço:** baixo (B) / médio (A).
**Decisão necessária:** o histórico recente moveu o Sobre para o topo de propósito. Esta é uma escolha de produto a validar com a Bia; o dado atual mostra o custo dela no mobile.

#### 0.3 Play com destino real `P0-3`
**Problema:** o botão de play abre um diálogo que anuncia a ausência do vídeo.
**Ação:**
- Enquanto `demo: true`, remover o controle de play (não simular um player) **ou** transformá-lo em ação real: o diálogo passa a oferecer "Falar no Instagram" / "Conversar sobre este projeto" como botão primário, além de "Fechar".
- A imagem inteira do still vira alvo clicável, não só o círculo de 64px.
- Manter o selo "Demonstração" e a nota da seção.
**Aceite:**
- Nenhum controle mobile leva a uma mensagem de desculpa sem ação seguinte.
- Tocar em qualquer ponto do quadro executa a mesma ação do botão.
- Quando o acervo real chegar, o play é reintroduzido com player (ver Fase 3).
**Onde:** `Works.tsx` (`WorkDetail`, `VideoDialog`), `content.ts`.
**Esforço:** baixo.

---

### Fase 1 — Estrutura mobile

#### 1.1 Navegação de polegar `P1-1`
**Problema:** a navegação desaparece em ≤760px e a página tem ~10 telas.
**Ação (recomendada):** barra fixa inferior no mobile com duas ações — **"Trabalhos"** (âncora) e **"Falar"** (canal real da Fase 0) — e um botão **"Menu"** que abre uma folha com as 5 seções.
**Requisitos:**
- Altura ≥56px + `env(safe-area-inset-bottom)`; fundo opaco (sem blur).
- Não cobre o rodapé (padding compensatório no fim da página) e some quando o `<dialog>` está aberto.
- `aria-expanded`, `aria-controls`, foco preso na folha, `Esc` fecha, âncora fecha.
- Item ativo indicado por `IntersectionObserver` (opcional, mas barato).
- `scroll-margin-top` em cada seção = altura do masthead + 12px.
**Alternativa mais discreta:** disclosure "Seções" dentro do masthead, com a mesma folha; perde o alcance do polegar.
**Aceite:**
- Qualquer seção alcançável em 1 toque.
- Barra não encobre conteúdo nem a última linha do rodapé em 320×568.
- Controles ≥44×44; foco visível; leitor de tela anuncia estado.
**Onde:** `Masthead.tsx` (novo componente `MobileDock`/`SectionMenu`), `App.tsx`, `site.css`.
**Esforço:** médio.

#### 1.2 Palco fixo para os formatos `P1-2`
**Problema:** trocar 16:9 → 9:16 tira 107px de largura e acrescenta 217px de altura; o cartão e tudo abaixo se deslocam.
**Ação:** no mobile, reservar um palco de altura estável (ex.: `aspect-ratio: 4/3`, fundo em papel) e encaixar cada formato dentro dele com `height/width: auto`, centralizado. 16:9 ocupa a largura; 1:1 e 9:16 ficam contidos, com margem lateral — o usuário entende o recorte sem a página pular.
**Aceite:**
- Trocar de formato não move a barra de abas nem o conteúdo abaixo (variação ≤4px de altura do palco).
- Nenhum formato é cortado; o rótulo "filme / corte / vertical" permanece visível.
- No desktop, o palco dinâmico atual continua.
**Onde:** `site.css` (breakpoint ≤900) e, se necessário, `Works.tsx`.
**Esforço:** baixo/médio.

#### 1.3 3D sob intenção `P1-3`
**Problema:** o iPhone 3D carrega um chunk de 266 kB gzip, monta ao chegar a 240px e roda `requestAnimationFrame` contínuo, com `pointermove` global e `dpr` até 1,75. Em celular, é o maior custo depois das fotos.
**Ação (sem remover a ideia):**
- Em `(max-width: 900px)` ou `(pointer: coarse)`, mostrar o **fallback SVG que já existe** e um botão "Ver em 3D".
- Montar `ToolStage` só após o toque; a partir daí, limitar `dpr` a 1,25 e pausar o loop quando a seção sai da viewport (`frameloop="demand"` + IntersectionObserver).
- Não instalar o listener de `pointermove` em ponteiro coarse.
- Em memória baixa (`navigator.deviceMemory <= 4`), manter o estático mesmo após o toque, com aviso discreto.
**Aceite:**
- Primeiro carregamento mobile não baixa o chunk de three.js.
- Nenhum frame contínuo de WebGL fora da viewport.
- "Ver em 3D" abre em ≤1 toque e mantém o enquadramento do desktop.
**Onde:** `ToolSlot.tsx`, `ToolStage.tsx`, `site.css`.
**Esforço:** médio.

#### 1.4 Imagens responsivas `P1-4`
**Problema:** 894 kB de JPG, sendo 566 kB na terceira foto (1500×2000) exibida a ~273px de largura.
**Ação:**
- Gerar 3 larguras por retrato (ex.: 480, 800, 1200) em AVIF/WebP com fallback JPG.
- Usar `srcSet` + `sizes` (o card tem ~80vw no mobile, ~440px no desktop), `width`/`height` explícitos e `decoding="async"`.
- Manter `loading="lazy"` (as fotos estão abaixo da dobra) e `draggable={false}`.
- Opcional: preload apenas da fonte display (Anton) para encurtar o primeiro desenho do H1.
**Aceite:**
- Total de imagens no primeiro carregamento mobile ≤450 kB.
- CLS de imagem = 0; nenhuma foto borrada em dpr 3.
- Fluxo de conteúdo continua simples (manifesto de fotos com as variantes, sem glob mágico escondendo o custo).
**Onde:** `site/src/assets/bia/`, `PortraitStack.tsx`, script de build (ex.: `sharp`).
**Esforço:** médio.

#### 1.5 Safe area, `dvh` e diálogo `P1-5`
**Ação:**
- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`.
- `env(safe-area-inset-bottom)` na barra inferior/rodapé; `env(safe-area-inset-top)` no masthead em landscape.
- Diálogo: `max-height: min(90dvh, 720px)` com corpo rolável; fechar com área ≥44px; CTA interna visível sem cortar.
- `scroll-padding-top`/`scroll-margin-top` coerentes com a altura real do masthead (hoje 57px mobile; o CSS usa 76px, o que é aceitável).
**Aceite:** diálogo cabe em 320×568 e em 390×844 com barra do Safari; nada sob o notch; rolagem de fundo não "vaza" para o diálogo.
**Onde:** `index.html`, `site.css`, `Works.tsx`.
**Esforço:** baixo.

---

### Fase 2 — Polimento e performance

#### 2.1 Alvos de toque `P2-1`
**Ação:** garantir 44×44 (ideal) ou no mínimo 24×24 (WCAG 2.2 AA, 2.5.8) com espaçamento de 8px entre alvos:
- CTA do masthead (hoje 102×37);
- abas de formato (27px);
- fechar diálogo (36px);
- "Ver as tiragens" (20px), "Role" (31px), "Voltar ao topo" (14px).
Para links inline, usar `inline-flex` + `min-height`/`padding` — `min-height` sozinho não amplia a área de um link inline.
**Aceite:** todos os controles ≥44px de altura no mobile; nenhum alvo adjacente com folga <8px; foco visível preservado.

#### 2.2 Microtipografia `P2-2`
**Ação:** piso de 11px para metadados essenciais e 12px para notas; reduzir levemente o tracking em strings longas; revisar altura de linha dos blocos mono. Corrigir a quebra de "9:16 · vertical" no diagrama (colunas iguais ou rótulo mais curto).
**Aceite:** nenhum texto essencial abaixo de 11px; contraste ≥4,5:1 (os pares atuais de `ink-muted` sobre papel medem ~5,4:1, então o problema é tamanho, não cor).

#### 2.3 Custo de composição `P2-3`
**Ação:** desligar o grão `body::after` (ou remover `mix-blend-mode`) em `(pointer: coarse)`; masthead com fundo opaco no mobile em vez de `backdrop-filter`; revisar `will-change` (passes, polaroids) para não manter camadas extras na página inteira; opcional: `content-visibility: auto` nas seções abaixo da dobra, testando antes para não quebrar reveals/observers.
**Aceite:** trace de scroll sem long tasks acima de 50ms em aparelho intermediário; nenhuma mudança visual perceptível além da textura mais discreta.

#### 2.4 Menos ruído, menos altura `P2-4`
**Ação:** no cartão mobile, manter uma única identificação da tiragem (faixa **ou** kicker), reduzir margens da faixa perfurada e encurtar a nota final da seção. Revisar o espaço morto entre o fim de Trabalhos e "Processo".
**Aceite:** cartão fica ~80–120px mais curto sem perder hierarquia; a página mobile fica abaixo de ~7.800px.

#### 2.5 Movimento e navegação `P2-5`
**Ação:** em saltos longos (rodapé → topo), usar rolagem instantânea ou limitar a animação; manter smooth apenas para âncoras próximas. Adicionar `touch-action: manipulation` e `:active` nos botões/abas; definir `-webkit-tap-highlight-color` na cor da marca (ou transparente com feedback próprio).
**Aceite:** nenhum salto de mais de 2 telas animado por mais de ~400ms; toque dá feedback imediato.

---

### Fase 3 — Quando o acervo real chegar

- **Vertical primeiro:** cada trabalho ganha um preview 9:16 mudo e `playsInline`, com pôster e legenda; toque abre player em tela cheia. No mobile, 9:16 é o formato natural da visita.
- **Reel na abertura:** vídeo leve (≤2 MB, 8–12s) como capa, mudo, com botão de som; respeitar economia de dados e `prefers-reduced-motion` (nesse caso, pôster estático).
- **Play real** substitui o diálogo demo; manter apenas um vídeo por cartão para não pesar.
- **Cases com números reais** (quando existirem): remover "demonstração" e atualizar `alt`, `line` e `notes`.
- **Fotos com direção de arte**: focal points por breakpoint, não só `object-position` global.

---

## 6. Decisões que dependem de você / da Bia

1. **WhatsApp:** qual número? É o desbloqueio mais rápido. Sem ele, aprovamos a CTA de Instagram como primária?
2. **Ordem mobile:** reordenar (Trabalhos cedo) ou manter o Sobre no topo e criar um teaser de trabalhos?
3. **3D:** aceitar o carregamento sob toque no mobile (recomendado) ou manter automático?
4. **Play demo:** remover o botão até existir vídeo ou manter com CTA de contato dentro do diálogo?
5. **Acervo:** existe previsão para reel/vídeos? Isso define quando a Fase 3 entra e se o selo "demonstração" sai.

---

## 7. Metas e protocolo de teste

### Matriz mínima
| Contexto | Especificação |
| --- | --- |
| iPhone SE (1ª geração) | 320×568, Safari real |
| Android comum | 360×740, Chrome real, 4G |
| iPhone 12/13/14 | 390×844, Safari real |
| iPhone Plus/Max | 414×896 |
| Tablet retrato | 768×1024 |
| Paisagem | 844×390 (masthead, safe area, diálogo) |
| Zoom de texto | 200% em 390×844 |
| Preferências | `prefers-reduced-motion: reduce`, economia de dados |

### Critérios de sucesso
- Nenhum scroll horizontal em 320px.
- CLS < 0,1 (meta 0,05) e sem deslocamento ao trocar formato.
- LCP < 2,5s em 4G/aparelho intermediário; INP < 200ms; sem long tasks >50ms no scroll.
- Peso inicial mobile: JS ≤ ~150 kB gzip (sem 3D), imagens ≤450 kB, fontes ≤80 kB.
- Toda seção alcançável em 1 toque; toda CTA abre canal real em 1 toque.
- Controles ≥44px; nenhum texto essencial <11px; contraste AA; foco visível.
- Funciona com teclado, leitor de tela e movimento reduzido.

### Checklist manual por tela
- [ ] Primeira tela entrega oferta + CTA sem rolagem.
- [ ] Um trabalho é visto até 1,5 tela.
- [ ] Trocar 16:9/1:1/9:16 não desloca a página.
- [ ] Barra/menu não cobre rodapé nem diálogo.
- [ ] Play leva a um destino real.
- [ ] Fotos nítidas e leves; nada "pula" ao carregar.
- [ ] Notch/barra inferior sem cortes.
- [ ] Voltar ao topo é rápido e previsível.

---

## 8. Sequência sugerida

| Etapa | Conteúdo | Resultado |
| --- | --- | --- |
| **1. Fase 0** | CTA real, trabalho cedo, play com destino | Site deixa de ter beco sem saída |
| **2. Fase 1** | Navegação, palco fixo, 3D sob toque, imagens, safe area | Mobile sólido e rápido |
| **3. Fase 2** | Toque, microtipografia, composição, feedback | Polimento perceptível |
| **4. Fase 3** | Reel e vídeos reais | Produto completo |

Antes de começar: commitar as alterações pendentes de `Works.tsx` e `site.css` (rolo novo + versão empilhada), que são a base deste plano.

---

## 9. Registro de implementação (12/12/2026)

Implementado neste passe:

- [x] CTA primária aponta para o Instagram (topo, abertura, dock e contato); o cartão "número a confirmar" saiu.
- [x] Ordem mobile: Abertura → Trabalhos → Sobre → Pós → Processo → Contato, via DOM (ordem de foco correta). Desktop intacto.
- [x] Play removido dos trabalhos `demo`; o diálogo só volta com acervo real.
- [x] Barra de polegar com Trabalhos / Menu / Falar, folha de seções com `<dialog>` e `safe-area-inset-bottom`.
- [x] Palco fixo 4:3 no seletor de formato; zero deslocamento ao alternar 16:9, 1:1 e 9:16.
- [x] Fita selecionável no mobile: Batismo / Casamento / Mega Help visíveis na faixa perfurada; a janela dourada desliza até o quadro, o carretel gira e só o projeto ativo é renderizado (página caiu de ~8.900px para ~7.300px).
- [x] Carretel dinâmico: ele mede o centro do quadro ativo e para centralizado acima dele, junto com a janela dourada; o contador `01 / 03` saiu do mobile (desktop preservado).
- [x] Formas suaves: arcos finos no hero e atrás do quadro, traço dourado sob a oferta, pílulas de metadados/seletor/selos e dock mobile em cápsula.
- [x] BlurText (React Bits + `motion`) no hero e na linha editorial; movimento reduzido respeitado.
- [x] Instrument Serif (direção B da prova tipográfica) na oferta, nos títulos de seção, na linha editorial e na capitular; Anton preservado no wordmark, nos números e nos nomes das tiragens.
- [x] 200% de texto em 320px mitigado: dock, cabeçalho de Trabalhos e nomes da fita limitados por `vw`, sem overflow horizontal.
- [x] 3D sob toque no mobile/ponteiro coarse; dpr limitado, render pausado fora da viewport, sem parallax de ponteiro.
- [x] Fotos responsivas em JPG + WebP (480/900/1200) com `srcset`, `sizes`, dimensões e script de geração.
- [x] Alvos de toque de 44px, piso de 11px para metadados, viewport com `viewport-fit=cover`, diálogo com `dvh`.
- [x] Grão fixo e blur do masthead desligados no mobile/coarse; scroll instantâneo no mobile.
- [x] `README` e documentação das fotos atualizados.

Ainda pendente:

- [ ] Validação em aparelho real (iPhone/Safari e Android intermediário) e com 200% de zoom; conferir o BlurText, a Instrument Serif e a leitura do dock.
- [ ] Frente Apple/iOS: decidir piso de suporte e tratar `color-mix()` (iOS < 16.2), safe areas laterais, `<dialog>`/scroll do fundo e HEIC. O 200% em 320px foi mitigado por `vw`, mas precisa de validação real. Detalhes e matriz em `MOBILE-NOTES.md`.
- [ ] Medir o custo do `motion`/BlurText (~44 kB gzip no bundle principal), da Instrument Serif (~43 kB de fonte) e do blur no iPhone; se pesar, migrar para `LazyMotion`/`m` ou reveal de CSS.
- [ ] Fase 3: reel, vídeos verticais, player real e cases.
- [ ] Decidir se o texto "Sobre" continua depois dos trabalhos ou se vira um teaser (a ordem atual é a opção A).

## Guardrails

- Não mudar a direção "Três Passes" (papel, serigrafia, amarelo/marsala).
- Não inventar vídeo, cliente, número ou depoimento.
- Não duplicar componentes: o mobile deve ser variação do mesmo sistema, não uma segunda página.
- Não regredir o desktop: rolo sticky, hover e composições largas ficam.
- Cada item entra com teste em 390×844 e 320×568 antes de fechar.

---

## Anexo — referências de implementação

```html
<!-- index.html -->
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover"
/>
```

```css
/* Alvos de toque reais: min-height não funciona em link inline */
@media (max-width: 760px) {
  .masthead-cta,
  .format-tab,
  .dialog-close {
    min-height: 44px;
  }

  .link-plain,
  .footer-top,
  .sheet-scroll {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }

  .format-tab {
    padding: 12px 16px;
  }

  .masthead {
    background: var(--paper); /* sem blur no mobile */
    backdrop-filter: none;
  }
}
```

```css
/* Palco estável: o formato muda dentro de uma área fixa */
@media (max-width: 900px) {
  .work-stage {
    aspect-ratio: 4 / 3;
    display: grid;
    place-items: center;
    padding: 8px;
    background: var(--paper-deep);
    border: 1px solid var(--rule-soft);
  }

  .work-stage .still {
    width: auto;
    height: 100%;
    max-width: 100%;
  }

  .work-stage .still[data-format="16:9"] {
    width: 100%;
    height: auto;
  }
}
```

```css
/* Barra de polegar */
.mobile-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  display: none;
  gap: 8px;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: var(--paper);
  border-top: 1px solid var(--rule);
}

@media (max-width: 760px) {
  .mobile-dock {
    display: flex;
  }

  main {
    padding-bottom: 76px;
  }
}

body:has(dialog[open]) .mobile-dock {
  display: none;
}
```

```tsx
/* Fotos responsivas (manifesto com variantes, sem mágica) */
<img
  src={photo.jpg800}
  srcSet={`${photo.avif480} 480w, ${photo.avif800} 800w, ${photo.avif1200} 1200w`}
  sizes="(max-width: 600px) 80vw, 440px"
  width={900}
  height={1600}
  loading="lazy"
  decoding="async"
  alt={photo.description}
/>
```

```tsx
/* 3D só depois da intenção */
const coarse = useMediaQuery("(pointer: coarse)");
const [enabled, setEnabled] = useState(!coarse);

return enabled ? <ToolStage /> : <button onClick={() => setEnabled(true)}>Ver em 3D</button>;
```
