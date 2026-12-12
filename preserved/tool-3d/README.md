# Peça 3D — iPhone 12

Modelo procedural do iPhone 12 (proporções reais 146,7 × 71,5 × 7,4 mm, câmeras duplas verticais, notch, laterais retas) preservado do protótipo da monografia. Foi a única parte do protótipo mantida ao recomeçar o projeto.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `ToolStage.tsx` | Modelo 3D em React Three Fiber. Cena, material, luzes e interação com a rolagem. |
| `ToolSlot.tsx` | Wrapper: lazy-load, `Suspense` e fallback estático se WebGL falhar. |
| `tool-3d.css` | Estilos da moldura, do canvas e do fallback. |

## Dependências

```bash
npm install three @react-three/fiber @react-three/drei
npm install -D @types/three
```

Versões usadas no protótipo: `three@0.187`, `@react-three/fiber@9.8`, `@react-three/drei@10.7`, React 19.

## Como usar

```tsx
import { ToolSlot } from "./tool-3d/ToolSlot";
import "./tool-3d/tool-3d.css";

<figure className="tool-figure">
  <ToolSlot />
  <figcaption>Instrumento de trabalho · iPhone 12 — modelo 3D</figcaption>
</figure>
```

O `ToolSlot` já carrega o `ToolStage` por `import()` dinâmico, então o bundle 3D (~987 KB, ~266 KB gzip) só é baixado quando o componente entra em cena. Ele também trata erro de WebGL exibindo o fallback desenhado em CSS.

## Observações

- O chunk do `ToolStage` é grande; se o novo projeto exigir orçamento de performance, considere carregá-lo só ao entrar na viewport.
- O componente usa `prefers-reduced-motion`? Não — a animação é controlada pelo pai. Se o novo site tiver movimento reduzido, pause a rotação no pai.
- O CSS referencia os tokens `--paper-hi`, `--paper-deep`, `--muted` e `--ink-soft`, com fallbacks. Ajuste aos tokens do novo projeto.
