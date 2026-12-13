# Ambiente do projeto — Bia Videomaker

Status: site novo implementado em React + Vite, com servidor Node. Identidade de cor preservada e peça 3D guardada.

## Ferramentas

| Ferramenta | Versão |
| ---------- | ------ |
| Node.js    | v24.22.0 |
| npm        | (via Node) |
| Python     | 3.14.3 (necessário para a skill UI/UX Pro Max) |
| OpenCode   | v2.4.5 |

## Skills instaladas (somente neste projeto)

Todas ficam em `.opencode/skills/`, portanto valem apenas para `C:\opencode\bia-videomaker` e não poluem a configuração global.

| Skill | ID | Origem | Versão |
| ----- | -- | ------ | ------ |
| Impeccable | `impeccable` | https://github.com/pbakaus/impeccable (`.opencode/skills/impeccable`) | 4.13.1 |
| UI/UX Pro Max | `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (`.claude/skills/ui-ux-pro-max`) | 2.15.0 |
| Security Audit | `security-audit` | https://github.com/cloudflare/security-audit-skill (`skills/security-audit`) | main |
| React Bits | `react-bits` | https://github.com/Marco9442/reactbits-skill (`react-bits`) | main |

### Observações

- **Impeccable**: a cópia local sobrepõe qualquer versão global. Scripts em `.opencode/skills/impeccable/scripts/`.
- **UI/UX Pro Max**: busca local via Python (`scripts/search.py`). Testada com sucesso.
- **React Bits**: busca o código atual dos componentes direto do registry oficial (`https://reactbits.dev/r/...`). Requer Node 22+; o conteúdo da skill está em chinês, mas o uso é funcional.
- **Security Audit**: skill de revisão de segurança da Cloudflare (modo orientação por padrão; auditoria completa só quando solicitada explicitamente).

## O que está no projeto

| Caminho | Conteúdo |
| --- | --- |
| `site/` | Site novo em React 19 + Vite + TypeScript, com servidor Node em `server.mjs`. |
| `design-tokens/` | Fundação de cor: amarelo primário, marsala secundária, escala neutra umber, temas claro/escuro e contraste verificado. `tokens.css`, `tokens.json`, `preview.html` e README. |
| `preserved/tool-3d/` | Peça 3D do iPhone 12 (React Three Fiber): `ToolStage.tsx`, `ToolSlot.tsx`, `tool-3d.css` e README com dependências. |
| `PRODUCT.md` | Briefing do produto e compromisso de marca (amarelo + marsala). |

## Site — direção "Três Passes"

```bash
cd site
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + vite build
npm start        # dist/ em http://127.0.0.1:3000
```

- Página única: abertura, sobre com as três fotos da Bia, pós-produção com iPhone 12 em 3D, tiragens em rolo de filme, processo em quatro passes e contato.
- Serigrafia em camadas sobre papel; Anton + Instrument Serif + Familjen Grotesk + Spline Sans Mono, auto-hospedadas. A Instrument entra na oferta, nos títulos e na linha editorial; o wordmark e os números continuam em Anton.
- Formas suaves: arcos finos, traço dourado sob a oferta, pílulas de metadados e dock mobile em cápsula.
- iPhone 12 branco procedural em React Three Fiber (three + drei), na diagonal, com flutuação e giro suave; carregado por `import()` quando a seção se aproxima.
- Tiragens: rolo de filme que se desenrola na horizontal com o scroll (3 quadros), mídia com seletor 16:9 / 1:1 / 9:16 e resumo à direita. Em telas estreitas, fita selecionável com carretel dinâmico.
- `MotionSlot`s reservados para animação/quebra de padrão; `?slots=1` mostra os contornos. O hero e a linha editorial usam BlurText (React Bits + `motion`).
- Movimento reduzido, skip link, foco visível e revelação por scroll com fallback sem JS.
- Conteúdo centralizado em `site/src/content.ts`; a idade é calculada a partir de `site.birthDate` (09/11/2006), não digitada à mão; fotos em `site/src/assets/bia/`.

## O que foi removido

- `prototype/` — o site anterior completo (React, Vite, GSAP, capa, Sobre, inserto, índice).
- `DESIGN.md` — a direção anterior "Monografia de arte".
- `.impeccable/` — auditorias, mockups, capturas e `design.json`.

## Pendências

- Número e link do WhatsApp (`whatsappPhone` em `site/src/content.ts`).
- Acervo real das três tiragens (Batismo, Casamento, Mega Help): trocar os SVGs de demonstração pelos vídeos e reescrever os resumos de exemplo com o relato da Bia.
- Revisar o texto de exemplo da Mega Help com a Bia antes de publicar como trabalho real.

