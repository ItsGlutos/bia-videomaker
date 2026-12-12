# Fotos da Bia

Salve aqui as fotos **base** da seção "Sobre", em ordem alfabética:

- `bia-01.jpg` — retrato principal
- `bia-02.jpg` — registro espontâneo
- `bia-03.jpg` — terceira foto

Depois gere as variantes responsivas (480/900/1200 px, JPG + WebP):

```bash
cd site
python scripts/make-photo-variants.py   # no macOS/Linux, use python3
```

O site lê apenas os arquivos com sufixo de largura (`bia-01-480.jpg`,
`bia-01-900.webp` etc.). As imagens base ficam como fonte e não são baixadas
pela página.

Formatos de entrada: `.jpg`, `.jpeg`, `.png`, `.webp`. Recomendado: lado maior
entre 1200 e 1800 px, proporção vertical ou quadrada. Se a foto base for mais
estreita que 1200 px, o script não faz upscale.

Ao adicionar uma nova foto, rode o script de novo e confira em `PortraitStack`
se o nome base está na lista `PORTRAITS`.

Enquanto a pasta não tiver fotos, a página mostra um retrato tipográfico
provisório — de propósito, sem banco de imagem genérico.
