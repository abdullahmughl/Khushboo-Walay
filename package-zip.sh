#!/usr/bin/env bash
# Build a theme ZIP you can upload in Admin → Online Store → Themes → Add theme → Upload zip file.
# The zip root must be the theme folder (config/, layout/, templates/ at top level), not a parent folder.
set -euo pipefail
THEME_DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-$THEME_DIR/../khushboo-walay-theme.zip}"
(
  cd "$THEME_DIR"
  zip -r "$OUT" . -x "*.DS_Store" -x "*.git*"
)
echo "Created: $OUT" >&2
echo "Upload in Shopify Admin → Online Store → Themes → Add theme → Upload zip file" >&2
