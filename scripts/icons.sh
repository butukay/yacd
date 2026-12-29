#!/usr/bin/env bash
# Render the square and pre-rounded variants from the same vector master.
set -euo pipefail
cd "$(dirname "$0")/../assets"
rsvg-convert -w 512 yacd.svg -o yacd.png
rsvg-convert -w 192 yacd.svg -o pwa-192x192.png
rsvg-convert -w 128 yacd.svg -o logo.png
magick yacd.png -define icon:auto-resize=64,48,32,24,16 yacd.ico

# The OS supplies its own mask. Keep the entire glyph inside the safe circle.
square_icon() {
  sed -E 's/ rx="[^"]+"//' yacd.svg
}
square_icon | rsvg-convert -w 180 -o apple-touch-icon-precomposed.png
square_icon | sed 's/<path /<path transform="translate(4 4) scale(.875)" /' \
  | rsvg-convert -w 512 -o pwa-maskable-512x512.png
