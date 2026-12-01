#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Maintenance only: CI serves the checked-in WebP files without ImageMagick.
# Keep source PNGs, dimensions and atlas quadrants intact.
for image in public/images/products/*.png; do
  magick "$image" -strip -quality 84 -define webp:method=6 "${image%.png}.webp"
done

# Derive responsive sizes at the original aspect ratio from the lossless
# artwork, keeping all atlas quadrants aligned and all existing URLs intact.
node --input-type=module - <<'JS' | while IFS=$'\t' read -r source variant width; do
import { artworkSources, productImages } from './src/product-images.js';

const generated = new Set();
for (const art of Object.values(productImages)) {
  const candidates = artworkSources(art);
  if (!candidates.length) continue;
  const [source] = candidates.at(-1);
  for (const [variant, width] of candidates.slice(0, -1)) {
    if (generated.has(variant)) continue;
    generated.add(variant);
    console.log([source.replace(/\.webp$/, '.png'), variant, width].join('\t'));
  }
}
JS
  magick "public/$source" -resize "${width}x" -strip -quality 84 -define webp:method=6 "public/$variant"
done
