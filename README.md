# Ascendence Health Services — Email Signature Generator

A lightweight, fully client-side web app that lets Ascendence Health Services employees create a standardized, branded email signature and paste it into Microsoft Outlook.

Employees enter their name, credentials, position, email and phone. They see a live preview (with a light/dark-mode simulation), then click **Copy Email Signature** and paste the result into Outlook.

- **Stack:** Next.js (App Router), TypeScript, Tailwind CSS v4, deployed on Vercel
- **No back end:** no database, authentication, analytics, cookies or local storage. Form values never leave the browser.
- **Not indexed:** `noindex, nofollow` set via page metadata and an `X-Robots-Tag` header.

---

## Project structure

```
brand/ascendence-symbol.svg          Official symbol (source asset; do not edit)
public/images/
  ascendence-symbol.svg              Symbol used in the web app UI
  ascendence-email-symbol-v1.png     Email logo (transparent PNG, 216x149 = 3x display size)
  ascendence-symbol-hires-v1.png     High-resolution transparent master
scripts/generate-logo-png.mjs        SVG -> PNG conversion script
src/
  app/                               Page, layout, metadata, global styles
  components/
    SignatureGenerator.tsx           Form + preview state, copy/download/reset actions
    EmployeeForm.tsx                 Employee information form
    SignaturePreview.tsx             Live preview (light/dark simulation)
    PreviewModeToggle.tsx            Light/Dark segmented control
    OutlookInstructions.tsx          "How to Add Your Signature to Outlook"
    SiteHeader / SiteFooter / BrandMark
  config/
    brand.ts                         Colors, company text, website, logo asset + base URL
    positions.ts                     Position dropdown options
    outlook-instructions.ts          Installation steps
  lib/
    signature.ts                     Signature HTML / plain-text / download generator (single template)
    employee.ts                      Form model, validation, normalization
    format.ts                        Name, credential, phone and email helpers
    escape.ts                        HTML escaping
    clipboard.ts                     Rich-text copy (Clipboard API + selection fallback), download
```

## Local development

Requires Node.js 20.9 or later.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Locally, the logo URL falls back to `http://localhost:3000/...`, and the page shows a **Configuration notice**. That's expected: signatures copied from a local build won't show the logo to anyone else.

## Quality checks and production build

```bash
npm run lint        # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck   # tsc --noEmit
npm run test        # Vitest unit tests for formatting, validation, escaping and the template
npm run build       # Production build
```

```bash
npm run check       # all of the above
```

## Configuration

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SIGNATURE_ASSET_BASE_URL` | Recommended | Permanent public HTTPS origin of the production deployment, e.g. `https://ahs-email-signature.vercel.app`. No trailing slash. Used to build the absolute logo URL embedded in every signature. |

If this variable isn't set, the app uses Vercel's system variable `NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL`, which always points to the project's production domain, even on preview deployments. Set the explicit variable anyway, so the logo URL never changes by accident (for example, if a custom domain is added later).

**Never** use a preview deployment URL (`*-git-*.vercel.app` or a hash URL). Those URLs can disappear, which would break the logo in every signature that references them.

See `.env.example`.

## Deploying to Vercel

1. Push this repository to GitHub. (It's already connected.)
2. In Vercel, choose **Add New → Project**, then import `ascendencehealthservices/ahs_email_signature`.
3. Vercel detects Next.js automatically. Keep the default build settings (`npm run build`, output `.next`).
4. Under **Settings → Environment Variables**, add `NEXT_PUBLIC_SIGNATURE_ASSET_BASE_URL` for the **Production** and **Preview** environments. Set it to the production URL Vercel assigns, for example `https://ahs-email-signature.vercel.app`. You can find this domain under **Settings → Domains** after the first deploy.
5. Redeploy, because `NEXT_PUBLIC_*` values are inlined at build time.
6. Check the deployment:
   - The page has no "Configuration notice".
   - `https://<your-domain>/images/ascendence-email-symbol-v1.png` loads.
   - Copy a signature, paste it into an email, and send a test message.
7. Optional: under **Settings → Deployment Protection**, leave production **public**. Email clients and image proxies must be able to fetch the logo without signing in.

Pushes to the production branch redeploy automatically. Only change the production domain if you plan for it: existing signatures reference the old domain's logo URL.

## Updating branding assets

The logo in sent emails is loaded from a URL, so every signature already in use points to a specific file.

1. Replace `brand/ascendence-symbol.svg` with the new official SVG. If the web app symbol changes too, copy it to `public/images/ascendence-symbol.svg` and `src/app/icon.svg`.
2. Generate a **new version** of the PNG. The script refuses to overwrite published files.
   ```bash
   npm run assets:logo -- v2
   ```
3. In `src/config/brand.ts`, update `SIGNATURE_LOGO.path` to `/images/ascendence-email-symbol-v2.png`. If the proportions changed, also update `width`/`height`. `DISPLAY_WIDTH` in the script must match `width`.
4. **Keep the old `-v1` files in `public/images/`.** Deleting them breaks existing signatures.
5. Ask employees to regenerate their signatures when convenient.

Colors and company text are in `src/config/brand.ts`. App UI colors are also defined as Tailwind theme tokens in `src/app/globals.css`.

## Adding or changing positions

Edit `src/config/positions.ts`:

```ts
{ id: "case-manager", label: "Case Manager", customTitle: "none" },
```

- `customTitle: "none"`: the label is used as the job title.
- `customTitle: "optional"`: a Job Title field is shown. If it's left blank, the label is used. (Currently: Administrative Staff.)
- `customTitle: "required"`: a Job Title field is shown and must be completed. (Currently: Leadership and Other. "Leadership" on its own isn't a usable job title.)

Positions never add clinical credentials automatically.

## Modifying the signature template

All signature markup comes from `generateSignatureHtml()` in `src/lib/signature.ts`. The preview, the clipboard copy and the HTML download all use it. When you edit it:

- Keep the layout table-based, with inline styles only. Don't use classes, `<style>` blocks, flexbox, grid, CSS variables, web fonts, SVG or base64 images.
- Keep explicit `width`/`height` on images and absolute HTTPS URLs.
- Escape every user value with `escapeHtml()`.
- Write colors exactly as `color:#RRGGBB` (uppercase, no spaces). The preview's dark-mode simulation in `src/app/globals.css` matches those strings.
- Run `npm run test`. The tests check the order of the content, the links, escaping and banned CSS.

Layout widths are set by `SIGNATURE_LAYOUT` (brand block 130px + 18px gap + 1px divider + 18px gap + 320px info column, about 487px total).

## Known email-client limitations

- **Images blocked by default.** Many clients, including Outlook, hide remote images until the recipient allows them. The alt text "Ascendence Health Services" appears instead. The company name is live text, so branding stays visible either way.
- **Classic Outlook for Windows** may convert the pasted logo into an embedded attachment, and can show it as an attachment icon on some recipients' devices. It uses the Word rendering engine and ignores some CSS, such as `letter-spacing` in some versions and `font-weight: 600` (rendered as bold). Spacing can differ by a pixel or two.
- **Dark mode varies by client.** Outlook (Windows, Mac and web) and Apple Mail usually lighten dark text automatically. Gmail apps may partially or fully invert colors. Some clients don't adjust at all, in which case the charcoal name and the black "ASCENDENCE" wordmark can be hard to read on dark backgrounds. The gold symbol, gold "HEALTH SERVICES" line, gold divider and gold website link stay legible on both light and dark backgrounds. The in-app dark preview is only an approximation.
- **Signature sync.** New Outlook and Outlook on the web can share signatures, but classic Outlook stores them per device. Employees may need to install the signature on each computer.
- **Mobile apps** (Outlook for iOS/Android) have their own, mostly plain-text, signature settings and don't support pasting rich HTML signatures.
- **Clipboard.** Rich copying needs a secure (HTTPS) page. In older browsers, the app falls back to selection-based copying. If both fail, it shows steps for selecting and copying the preview by hand.

## Manual testing checklist

Automated checks cover validation, formatting, escaping, template structure, rich and fallback clipboard copying (Chromium), download, reset and responsive layout. **None of the email clients below has been tested yet.** Complete this list after the first production deploy:

- [ ] Production page shows no "Configuration notice"; the logo URL is `https://<production-domain>/images/ascendence-email-symbol-v1.png`
- [ ] Copy works in Edge, Chrome, Safari and Firefox
- [ ] Classic Outlook for Windows: paste, save, send a test; check the logo, alignment, divider and links
- [ ] New Outlook for Windows: same checks
- [ ] Outlook on the web: same checks
- [ ] Outlook for Mac (if used)
- [ ] Received in Gmail (web and mobile app)
- [ ] Received in Apple Mail / iOS Mail
- [ ] Received in Outlook mobile (iOS/Android)
- [ ] Each of the above in dark mode
- [ ] Email, phone and website links open the right app or page
- [ ] Long name, multiple credentials and a long custom title wrap without overlapping
- [ ] Signature without credentials or phone shows no stray commas or empty lines
- [ ] Downloaded HTML file opens and displays correctly in a browser
- [ ] Keyboard-only use: Tab through the fields, preview toggle, copy, download, reset and the instruction sections
- [ ] Screen reader announces field errors and the copy success message
