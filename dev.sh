#!/usr/bin/env bash
# Shopify CLI ignores PATH for its embedded Ruby; it uses SHOPIFY_RUBY_BINDIR when set.
# Ruby 4 + cli-ruby cannot load `pstore`; use Ruby 3.3's bin directory.
# See: https://github.com/Shopify/cli (ruby.ts — getRubyBinDir / SHOPIFY_RUBY_BINDIR)
set -euo pipefail
THEME_DIR="$(cd "$(dirname "$0")" && pwd)"

find_ruby33_bindir() {
  local p
  for p in /opt/homebrew/opt/ruby@3.3/bin /usr/local/opt/ruby@3.3/bin; do
    if [[ -x "$p/ruby" ]]; then
      echo "$p"
      return 0
    fi
  done
  return 1
}

BINDIR="$(find_ruby33_bindir || true)"
if [[ -z "$BINDIR" ]]; then
  echo "Install Ruby 3.3: brew install ruby@3.3" >&2
  echo "Then run this script again." >&2
  exit 1
fi

export SHOPIFY_RUBY_BINDIR="$BINDIR"
export PATH="$BINDIR:$PATH"
echo "SHOPIFY_RUBY_BINDIR=$SHOPIFY_RUBY_BINDIR ($("$BINDIR/ruby" -v))" >&2

exec shopify theme dev --path "$THEME_DIR" "$@"
