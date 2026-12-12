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
│  ├─ fonts/            Anton, Familjen Grotesk e Spline Sans Mono (auto-hospedadas)
│  ├─ stills/           três estudos gráficos de demonstração (SVG)
│  └─ favicon.svg
├─ src/
│  ├─ assets/bia/       fotos reais da Bia (o site lê até três)
│  ├─ components/       Masthead, Opening, About, PostProduction, Works, Process, Contact
│  ├─ components/tool/  iPhone 12 branco em React Three Fiber
│  ├─ lib/hooks.ts      revelação por scroll, in-view e movimento reduzido
│  ├─ styles/site.css   sistema visual completo
│  ├─ content.ts        TODO o texto, links e dados editáveis
│  └─ App.tsx
└─ server.mjs           servidor Node estático + /api/health
```

## Editar conteúdo

Quase tudo vive em `src/content.ts`:

- `site` — nome, idade, cidade, ano, oferta, **número do WhatsApp** e mensagem pré-preenchida.
- `bio` — dois parágrafos da seção Sobre.
- `facts` — a grade de dados.
- `works` — as tiragens. `demo: true` mantém o selo de demonstração.
- `process` — as quatro etapas.

### WhatsApp

Enquanto `site.whatsappPhone` for `null`, a CTA principal vira **"Quero conversar"** e leva à seção de contato, que mostra um cartão "número a confirmar". Nenhum número é inventado.

Para ativar, preencha só os dígitos, com DDI e DDD:

```ts
whatsappPhone: "5511999999999",
```

A CTA passa a abrir `wa.me/...` com a mensagem de `whatsappMessage`.

### Fotos da Bia

Salve até três imagens em `src/assets/bia/`, em ordem alfabética:

```
bia-01.jpg   retrato principal
bia-02.jpg   registro espontâneo
bia-03.jpg   terceira foto
```

O `import.meta.glob` em `About.tsx` encontra os arquivos automaticamente. Sem fotos, a página mostra um retrato tipográfico com o monograma — intencional, sem banco de imagem genérico. Formatos: jpg, jpeg, png, webp.

### Trabalhos e mídia

Os três estudos atuais são **composições gráficas de demonstração**, não trabalhos de clientes. Quando o acervo real chegar:

1. Troque `still` pelos arquivos reais (ou vídeos/pôsteres).
2. Atualize `alt`, `title`, `line` e `demo: false`.
3. O diálogo de play hoje avisa que o vídeo não foi adicionado — troque-o pelo player quando houver filme.

## Espaços para animação

Elementos marcados com `<MotionSlot>` são áreas reservadas para animação ou quebra de padrão:

- `hero-passes` — os três passes encaixando no registro.
- `post-tool` — o iPhone 12 branco em 3D, flutuando na diagonal.
- `process-diagram` — o diagrama "uma diária → três saídas", inclinado.
- `about-pull` — a linha editorial em tamanho grande.
- `contact-panel` — o bloco de contato.

Abra `http://localhost:5173/?slots=1` para ver todos os slots com contorno e etiqueta. O movimento de encaixe já está implementado e respeita `prefers-reduced-motion`.

## Acessibilidade

- Um `h1`, seções com `aria-labelledby`, skip link.
- Seletor de formato é um `tablist` com setas, Home e End.
- Diálogo nativo `<dialog>` com foco gerenciado.
- Marcas de registro e stills decorativos com `aria-hidden`.
- WCAG 2.2 AA de contraste nos pares usados; foco visível; alvos de toque.
- Movimento reduzido desliga transições e já entrega os passes encaixados.

## Direção

- **Tipografia:** Anton (display), Familjen Grotesk (texto), Spline Sans Mono (dados de registro).
- **Cor:** tokens de `../design-tokens/tokens.css`, forçados no tema claro (`data-theme="light"`).
- **Imagens:** SVG com textura de grão e sobreposição `multiply`; sem fotos de banco.
