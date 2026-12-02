#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../public/brand"

# Keep the owner-supplied artwork for sharing and structured metadata. The
# lossless crop covers the 137 × 29 header clip at its original CSS scale.
magick jaford-brand.png -crop 896x192+0+0 +repage -strip \
  -define webp:lossless=true -define webp:method=6 jaford-wordmark.webp
# The tab icon uses the same wordmark as the header, without the source
# image's text outside the header crop. Keep the proportions on a square.
magick jaford-wordmark.webp -fuzz 4% -trim +repage -transparent white \
  -resize 62x62 -background none -gravity center -extent 64x64 -strip \
  -define png:compression-level=9 jaford-wordmark-icon.png
