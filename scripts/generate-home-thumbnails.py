"""Rebuild the compact homepage artwork with Pillow's AVIF encoder."""
import json
import subprocess
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parent.parent
registry = subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import {productImages} from './src/product-images.js'; console.log(JSON.stringify(productImages));"],
    cwd=root, text=True,
)
for artwork in json.loads(registry).values():
    if not artwork.get("homeThumbnail"):
        continue
    source = root / "public" / artwork["src"]
    with Image.open(source) as original:
        for width in (220, 440):
            size = width, round(original.height * width / original.width)
            thumbnail = original.convert("RGBA").resize(size, Image.Resampling.LANCZOS)
            thumbnail.save(source.with_name(f"{source.stem}-home-{width}.avif"), quality=57, speed=6)
