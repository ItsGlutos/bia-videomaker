#!/usr/bin/env python3
"""Gera variantes responsivas das fotos da Bia em JPG e WebP.

Uso:
    python scripts/make-photo-variants.py

Lê os arquivos base em src/assets/bia/ (ex.: bia-01.jpg) e cria, ao lado:
    bia-01-480.jpg / bia-01-480.webp
    bia-01-900.jpg / bia-01-900.webp
    ...

Larguras que passam da largura original são ignoradas (nunca há upscale).
Os arquivos base permanecem intactos e não entram no bundle: PortraitStack
importa apenas as variantes com `-<largura>`.
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "src" / "assets" / "bia"
SOURCE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}
WIDTHS = (480, 900, 1200)
JPEG_QUALITY = 82
WEBP_QUALITY = 80

for source in sorted(PHOTOS.glob("bia-*")):
    if source.suffix.lower() not in SOURCE_SUFFIXES:
        continue  # README, variantes e outros arquivos
    if len(source.stem.split("-")) > 2:
        continue  # já é variante (bia-01-480)

    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        original_width, original_height = image.size

        for width in WIDTHS:
            if width > original_width:
                continue

            height = round(original_height * width / original_width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)

            jpg_path = source.with_name(f"{source.stem}-{width}.jpg")
            webp_path = source.with_name(f"{source.stem}-{width}.webp")

            resized.save(
                jpg_path,
                "JPEG",
                quality=JPEG_QUALITY,
                optimize=True,
                progressive=True,
            )
            resized.save(
                webp_path,
                "WEBP",
                quality=WEBP_QUALITY,
                method=6,
            )

            print(
                f"{source.name} -> {jpg_path.name} ({jpg_path.stat().st_size // 1024} kB), "
                f"{webp_path.name} ({webp_path.stat().st_size // 1024} kB)"
            )
