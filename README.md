# lefto.co

Handmade ceramics by TAI and maoni — Los Gatos, California.
Static site (HTML + CSS + JS, no build step), hosted on GitHub Pages.

Live: https://imangu919.github.io/Lefto/ (custom domain lefto.co coming later)

## Structure

- `index.html` — single page: hero, works, story, drop. Bilingual (EN / 繁體中文) via `data-en` / `data-zh` attributes, toggle in the header, default follows the browser language.
- `styles.css` — design system. Palette: warm beige `#E4DBCA` (logo background), off-white paper `#FAF7F1`, dark brown ink, terracotta accent.
- `script.js` — language toggle + fade-in on scroll.
- `.nojekyll` — tells GitHub Pages to skip Jekyll processing.

## How to update

- **Add a work:** copy a `<article class="work-card">` block in `index.html`, fill in the real specs (same format as the IG spec: name, Clay, Firing, size, Status). Replace the `.work-visual` SVG block with an `<img>` once photos are ready.
- **Change drop status:** edit the `.hero-note` line and the Drop section.
- **Change language text:** edit the `data-en` / `data-zh` attributes (the visible text is filled in by JS).
- **Email list:** not wired up yet — the Drop section links to Instagram for now. Next step is picking a list service (e.g. Buttondown, free) and swapping the follow button for a signup form.

## Deploy

Push to `main` — GitHub Pages publishes automatically.
Settings → Pages → Branch: `main` (first-time setup only).

## Rules

- No secrets in this repo. Checkout is via Stripe Payment Links (created in the Stripe dashboard, only the public link URL goes on the site). Never commit a Stripe secret key.
- No home address or personal phone number on the site.
