#!/usr/bin/env bash
# Render the square and pre-rounded variants from the same vector master.
set -euo pipefail
cd "$(dirname "$0")/../assets"
rsvg-convert -w 512 yacd.svg -o yacd.png
rsvg-convert -w 192 yacd.svg -o pwa-192x192.png
rsvg-convert -w 128 yacd.svg -o logo.png
magick yacd.png -define icon:auto-resize=64,48,32,24,16 yacd.ico

# The OS supplies its own mask. Keep the entire glyph inside the safe circle.
sed 's/rx="15"/rx="0"/' yacd.svg | rsvg-convert -w 180 -o apple-touch-icon-precomposed.png
sed -e 's/rx="15"/rx="0"/' \
    -e 's/<g stroke-width/<g transform="translate(4 4) scale(.875)"><g stroke-width/' \
    -e 's|</svg>|</g></svg>|' yacd.svg | rsvg-convert -w 512 -o pwa-maskable-512x512.png
