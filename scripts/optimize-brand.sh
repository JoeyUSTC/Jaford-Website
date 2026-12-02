#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../public/brand"

# Keep the owner-supplied artwork for sharing and structured metadata. The
# lossless crop covers the 137 × 29 header clip at its original CSS scale.
magick jaford-brand.png -crop 896x192+0+0 +repage -strip \
  -define webp:lossless=true -define webp:method=6 jaford-wordmark.webp
# Use the original J glyph at a legible size for the tab icon. The site
# canvas keeps the silhouette visible against light and dark tab bars.
magick jaford-wordmark.webp -crop 136x192+0+0 +repage -fuzz 4% -transparent white \
  -trim +repage -resize 22x24 -gravity center -background '#f5f1e9' -extent 32x32 \
  -alpha remove -strip -define png:compression-level=9 jaford-tab-j.png
