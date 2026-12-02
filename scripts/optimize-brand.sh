#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../public/brand"

# The lossless crop covers the 137 × 29 header clip at its original CSS scale.
magick ../../assets/brand/jaford-brand-original.png -crop 896x192+0+0 +repage -strip \
  -define webp:lossless=true -define webp:method=6 jaford-wordmark.webp
# Use the same original J glyph for every browser and site-preview icon.
make_j_icon() {
  local edge="$1" destination="$2"
  magick jaford-wordmark.webp -crop 136x192+0+0 +repage -fuzz 4% -transparent white \
    -trim +repage -resize "$((edge * 11 / 16))x$((edge * 3 / 4))" \
    -gravity center -background '#f5f1e9' -extent "${edge}x${edge}" \
    -alpha remove -strip -define png:compression-level=9 "$destination"
}
make_j_icon 32 jaford-tab-v2.png
make_j_icon 180 jaford-touch-v2.png
make_j_icon 256 jaford-preview-v2.png
magick jaford-tab-v2.png -define icon:auto-resize=32,16 jaford-tab-v2.ico

# Historical pages and browsers may still request these paths.
cp jaford-tab-v2.ico ../favicon.ico
cp jaford-preview-v2.png ../apple-touch-icon.png
cp jaford-tab-v2.png jaford-tab-j.png
cp jaford-tab-v2.png jaford-favicon.png
cp jaford-preview-v2.png jaford-brand.png
make_j_icon 64 jaford-wordmark-icon.png
