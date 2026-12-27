# Pura Lifesciences Corporate Website (`pura_lifesciences_site`)

Non-destructive fixed build created alongside the original untouched Google Stitch export (`stitch_pura_lifesciences_corporate_website/`). See [../CHANGES.md](../CHANGES.md) for a full before/after diff log and list of other existing issues.

## Pages
- `index.html` — Home
- `about.html` — About Us
- `specializations.html` — Specializations
- `partners.html` — Our Partners
- `growth.html` — Our Growth
- `compliance.html` — Compliance
- `contact.html` — Contact Us

## Reusable Design System Components
- `components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- `components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- `components/input-field.html` — `input-field-text`, `input-field-icon`
- `components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Quick Preview (No Build Required)
Open `index.html` directly in any browser. Pages currently use the Tailwind Play CDN with the shared `assets/js/tailwind-config.js`, `assets/css/custom.css`, `assets/js/main.js`, and shared images in `assets/images/`.

## Switching to Compiled Production CSS
```bash
npm install
npm run build
```
Then in each `*.html` file, replace:
```html
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<script src="assets/js/tailwind-config.js"></script>
<link rel="stylesheet" href="assets/css/custom.css">
```
with:
```html
<link rel="stylesheet" href="assets/css/styles.css">
```

## Wiring Up the Enquiry Form Backend
Deploy `api/enquiry.js` on Vercel/Netlify (or adapt for Express/Cloud Functions), configure your email provider inside it, and ensure the `data-endpoint="/api/enquiry"` attribute is present on `#contact-form` in `index.html` and `contact.html`.
