# Design tokens — Bia Videomaker

Versão `0.1`. Fundação visual derivada de uma decisão já fechada: **amarelo como cor principal, marsala como secundária**. O trabalho aqui é fazer as duas conversarem — e não apenas existirem lado a lado.

## Como as cores conversam

- **Mesma temperatura.** O amarelo vive em torno de 48° e o marsala em torno de 352°. Os dois são quentes; nenhum é frio o bastante para brigar com o outro.
- **Tensão complementar, não oposição.** O ouro puxa luz, atenção e movimento. O vinho puxa peso, intimidade e permanência. Por isso o amarelo é ação e o marsala é voz.
- **Neutros tirados das duas cores.** A escala `umber` é um marrom quente, não um cinza. É o que impede o sistema de parecer um tema pronto com duas cores coladas por cima.
- **Mesma gramática de escala.** `gold`, `marsala` e `umber` vão de 50 a 950 (o umber até 1000), com passos equivalentes. Componentes nunca usam a escala crua: usam os tokens semânticos.
- **Nada de preto ou branco puros no conteúdo.** O fundo mais escuro é `umber-1000` e o mais claro é `umber-0`. O contraste é alto sem o ruído do cinza de sistema.

## Regras de uso

1. **Texto sobre amarelo é sempre `--color-on-primary` (umber escuro).** Branco sobre amarelo dá 1.83:1 e está proibido.
2. **Amarelo é destaque, não corpo de texto.** Use em CTA, foco, seleção e detalhes. Blocos grandes de amarelo pedem texto escuro e áreas de respiro.
3. **Marsala como texto:** no tema claro use `marsala-700` ou mais escuro; no escuro, `marsala-300` ou mais claro. `marsala-600` é a cor de preenchimento (botão/bloco) com texto claro.
4. **`--color-fg-subtle` é apoio, não leitura.** 3.50:1 no claro — só para texto grande (≥24px ou ≥18.66px em negrito) ou elementos não textuais.
5. **Foco e seleção pertencem ao sistema.** Anel de foco em marsala no claro e em ouro no escuro; seleção de texto em amarelo com tinta escura.
6. **Sombras têm deslocamento e blur**, sempre na cor umber. Halo colorido sem offset não é profundidade.

## Contraste verificado (WCAG)

### Tema claro

| Par | Razão |
| --- | --- |
| `fg` sobre `bg` | 17.17:1 |
| `fg-muted` sobre `bg` | 5.38:1 |
| `fg-subtle` sobre `bg` | 3.50:1 (só texto grande) |
| `on-primary` sobre `primary` | 9.38:1 |
| `on-secondary` sobre `secondary-fill` | 8.69:1 |
| `secondary` sobre `bg` | 8.20:1 |
| `success` sobre `bg` | 5.72:1 |
| `danger` sobre `bg` | 6.18:1 |

### Tema escuro

| Par | Razão |
| --- | --- |
| `fg` sobre `bg` | 17.92:1 |
| `fg-muted` sobre `bg` | 11.03:1 |
| `fg-subtle` sobre `bg` | 7.68:1 |
| `on-primary` sobre `primary` | 11.47:1 |
| `secondary` (marsala-300) sobre `bg` | 7.47:1 |
| `on-secondary` sobre `secondary-fill` | 8.69:1 |
| `success` sobre `bg` | 9.12:1 |
| `danger` sobre `bg` | 7.46:1 |

## Arquivos

| Arquivo | Uso |
| --- | --- |
| `tokens.css` | Custom properties prontas para qualquer stack. Tema claro padrão, escuro por `data-theme="dark"` ou preferência do sistema. |
| `tokens.json` | Formato DTCG, para Style Dictionary, Figma Tokens ou geração de código. |
| `preview.html` | Espécime visual: escalas, pares semânticos, tipografia e movimento. Abra no navegador. |

## Como usar

```html
<link rel="stylesheet" href="design-tokens/tokens.css" />
```

Tema escuro explícito:

```html
<html lang="pt-BR" data-theme="dark">
```

Sem `data-theme`, o tema segue `prefers-color-scheme`. Para forçar o claro em um visitante que prefere escuro, use `data-theme="light"`.

## O que ainda está aberto

- **Par tipográfico.** As famílias são pilhas de sistema provisórias; a escolha real ainda não foi feita. A escala e o ritmo já servem a qualquer par aprovado.
- **Stack.** O projeto não tem scaffold; os tokens são agnósticos.
- **Mundo visual e composição.** Este pacote define a fundação de cor e medida, não o layout, as imagens ou o gesto de assinatura da página.
- **Marca gráfica.** Logo, textura, iconografia e fotografia ainda não existem.
