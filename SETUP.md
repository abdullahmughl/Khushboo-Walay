# Khushboo Walay theme — setup

## Collections (data)

Create Shopify collections with handles that match your merchandising (examples from the React app):

| Handle (suggested) | Purpose |
|--------------------|---------|
| `woody` | Woody & Oud family |
| `floral` | Floral family |
| `fresh` | Fresh & citrus |
| `oriental` | Oriental / amber |

Assign products to each collection. The **All** collection (`/collections/all`) powers the shop grid and homepage featured products.

## Navigation

1. **Online Store → Navigation** — create a **main menu** with links to:
   - All products (`/collections/all`)
   - Collections index (`/collections`)
   - Pages: About, Fragrance guide, Craft, FAQ, Contact (create pages first; handles should match URLs you want, e.g. `about`, `fragrance-guide`).
2. In **Theme customize → Header**, assign that menu (optional; default hardcoded fallbacks exist when the menu is empty).

## Pages

Create **Pages** with content migrated from the React app (or paste HTML). Suggested handles:

- `about` — Our story  
- `fragrance-guide`  
- `craft` — Craftsmanship  
- `faq`  
- `contact` — use page template; add contact form block or Shopify contact form app if needed.

Assign template **Default** (`page.json`).

## Product metafields (namespace `custom`)

Define in **Settings → Custom data → Products**:

| Key | Type | Used on PDP |
|-----|------|----------------|
| `top_notes` | Single line text or multi-line | Key notes + pyramid |
| `heart_notes` | Same | Same |
| `base_notes` | Same | Same |
| `editorial_title` | Single line | Editorial block |
| `editorial_text` | Multi-line text or rich text | Editorial block |
| `editorial_image` | File (image) | Editorial block |
| `recommended_products` | List of product references | “You may also like” |

Liquid uses `product.metafields.custom.*`.

## Policies

Fill **Settings → Policies** (shipping, refund, privacy, terms) so footer links work.

## Images

See [ASSETS.md](ASSETS.md). Upload hero/editorial images in **Theme customize** for each section, or to **Content → Files** and pick in the editor.

## Local development

From the **repository root** (parent of `theme/`):

```bash
shopify theme dev --path theme
```

If the `pstore` error below applies to you, use the helper (after `brew install ruby@3.3`):

```bash
chmod +x theme/dev.sh
./theme/dev.sh
```

### Upload the theme **without** Shopify CLI (no Ruby)

You do **not** need `shopify theme dev` to get the theme into Shopify.

1. Create a zip whose **root is the theme folder** (folders like `config/`, `layout/`, `templates/` must sit at the top of the zip, not inside another folder):

   ```bash
   chmod +x theme/package-zip.sh
   ./theme/package-zip.sh
   ```

   That writes `khushboo-walay-theme.zip` next to the `theme/` directory. Or: `cd theme && zip -r ../my-theme.zip .`

2. In **Shopify Admin → Online store → Themes → Theme library → Add theme → Upload zip file**, choose that zip.

3. Preview and **Publish** when ready.

You can keep editing files locally and re-upload a new zip when you want (or use GitHub-connected themes if you use that workflow).

### Troubleshooting: `cannot load such file -- pstore` + “You cannot use gems with Shopify CLI”

Shopify CLI runs embedded **cli-ruby** that `require`s `pstore`. **`gem install pstore` does not help** (gems are restricted in that subprocess). **Ruby 4.x** breaks this.

**Important:** the CLI does **not** rely on `PATH` alone for Ruby. It uses the environment variable **`SHOPIFY_RUBY_BINDIR`**: the directory that contains the `ruby` binary (for example `.../ruby@3.3/bin`). If that is unset, it runs plain `ruby`, which on your machine is still **4.0.1** — which is why `PATH=... ruby@3.3` did not fix it.

1. Install Ruby 3.3:

   ```bash
   brew install ruby@3.3
   ```

2. **Recommended:** run the repo helper (sets `SHOPIFY_RUBY_BINDIR` + `PATH`):

   ```bash
   chmod +x theme/dev.sh
   ./theme/dev.sh
   ```

3. **One-off** (Apple Silicon — adjust if your `ruby@3.3` lives elsewhere):

   ```bash
   export SHOPIFY_RUBY_BINDIR="/opt/homebrew/opt/ruby@3.3/bin"
   shopify theme dev --path theme
   ```

   Intel Homebrew is often:

   ```bash
   export SHOPIFY_RUBY_BINDIR="/usr/local/opt/ruby@3.3/bin"
   shopify theme dev --path theme
   ```

4. Confirm Ruby 3.3 exists:

   ```bash
   /opt/homebrew/opt/ruby@3.3/bin/ruby -v
   ```

**Optional:** `npm i -g @shopify/cli@latest` and/or `brew upgrade shopify-cli`.

## Collections landing

The **List collections** template (`/collections`) uses `templates/list-collections.json`. Open **Theme customize → template List collections** and assign a **Collection** to each tile (handles `woody`, `floral`, `fresh`, `oriental` once you create those collections).

## Customer accounts

Header **Account** links to Shopify customer login (`routes.account_login_url`). Configure **Settings → Customer accounts** in admin.
