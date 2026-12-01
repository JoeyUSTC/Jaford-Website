#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../public/brand"

# Keep the owner-supplied artwork for sharing and structured metadata. The
# lossless crop covers the 137 × 29 header clip at its original CSS scale.
magick jaford-brand.png -crop 896x192+0+0 +repage -strip \
  -define webp:lossless=true -define webp:method=6 jaford-wordmark.webp
magick jaford-brand.png -resize 128x -strip \
  -define png:compression-level=9 jaford-favicon.png
