# BARAKA Invest — Website

Marketing site for BARAKA Invest: institutional-grade research on countries,
sectors and industries, with Shariah-conscious analysis.

## What's in here

```
baraka-invest-website/
├── dist/                      ← the deployed site (Netlify publishes this folder)
│   ├── index.html             ← website V5, cycle of 30 Nov 2026 (records to Nov 2026), updated 10 Dec 2026 (v2 of 10 Dec)
│   └── assets/
│       ├── fonts/             ← Cinzel + Lato web fonts
│       ├── img/               ← logo, favicons
│       └── samples/           ← the 12 sample reports linked from the Samples page
├── netlify.toml               ← publish = "dist"
├── netlify/edge-functions/
│   ├── geo-block.ts           ← 451 for restricted / sanctioned jurisdictions
│   └── password-gate.ts       ← whole site behind a password
└── tools/                     ← scripts for the previous (bundler) build; they do not apply to V5
```

Each sample card on the page links (Open and Download) to its file in
`dist/assets/samples/`; the file name, report type, line and page count on
every card match the PDF it opens.

## Sections on the page

- Hero — "Knowledge, amplified. Decisions, sharpened."
- Coverage — the four research disciplines
- Shariah Intelligence — screening and purification guidance
- How it works — subscription to conviction
- Subscriptions — the plan builder (discipline + scope)
- Testimonials
- FAQ

## How to view it locally

Serving the folder is more reliable than double-clicking `index.html`, because
the page loads fonts and the sample PDFs. From inside `dist/`, run:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

## Ideas for making it more complex

- Turn the plan builder into a real quote/checkout flow
- Add a working "Request this plan" form that emails the team
- Build out the report catalogue as its own browsable page
- Add a subscriber login area for delivered reports
- Split the single page into multiple routes (Coverage, Shariah, Pricing, FAQ)
- Add a blog or research-notes section

## Deploying it live (free options)

- **GitHub Pages** — Settings → Pages, from the `main` branch
- **Netlify** or **Vercel** — connect this repo for automatic deploys
