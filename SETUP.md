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

- Página única: abertura, sobre, pós-produção com iPhone 12 em 3D, trabalhos (três estudos de demonstração), processo em quatro passes e contato.
- Serigrafia em camadas sobre papel; Anton + Familjen Grotesk + Spline Sans Mono, auto-hospedadas.
- iPhone 12 branco procedural em React Three Fiber (three + drei), na diagonal, com flutuação e giro suave; carregado por `import()` quando a seção se aproxima.
- Seletor de formato acessível por trabalho (16:9, 1:1, 9:16), diálogo de vídeo com estado "ainda não adicionado".
- Quatro `MotionSlot` reservados para animação/quebra de padrão; `?slots=1` mostra os contornos.
- Movimento reduzido, skip link, foco visível e revelação por scroll com fallback sem JS.
- Conteúdo centralizado em `site/src/content.ts`; fotos em `site/src/assets/bia/`.

## O que foi removido

- `prototype/` — o site anterior completo (React, Vite, GSAP, capa, Sobre, inserto, índice).
- `DESIGN.md` — a direção anterior "Monografia de arte".
- `.impeccable/` — auditorias, mockups, capturas e `design.json`.

## Pendências

- Número e link do WhatsApp (`whatsappPhone` em `site/src/content.ts`).
- Salvar as fotos reais da Bia em `site/src/assets/bia/`.
- Acervo de trabalhos e vídeos reais; trocar os estudos de demonstração.
- Decidir se a peça 3D em `preserved/tool-3d/` entra no novo site.

