// Country access control, applied at the edge before any page is served.
//
// The site is open only to the countries in ALLOWED; every other country is
// blocked, and so is a visitor whose country cannot be determined.
//
// Two lists, deliberately kept apart:
//   ALLOWED  the jurisdictions we serve. Add a market here as counsel clears it.
//   TIER_B   sanctions. Permanent policy; changed only on an OFAC change.
//            Checked first, so a sanctioned country is blocked even if it is
//            ever added to ALLOWED by mistake, and its visitors are told the
//            real reason.
//
// Blocked visitors get 451 Unavailable For Legal Reasons with a short
// explanation, rather than a silent failure, so a legitimate prospect
// understands why and can still reach us.
//
// Note this restricts browsing, not solicitation, and any visitor using a VPN
// will present another country's address. It is a compliance signal, not a wall.

import type { Context } from "https://edge.netlify.com";

// The only jurisdictions the site is served to (since 9 Dec 2026).
// ISO 3166-1 alpha-2 codes as Netlify reports them. Territories with their own
// code (e.g. Puerto Rico "PR", Guam "GU") are not included by "US".
const ALLOWED = new Set([
  "US", // United States
  "CA", // Canada
  "CH", // Switzerland
  "LB", // Lebanon (since 10 Dec 2026)
]);

// Sanctions — permanent. Do not edit when opening a cleared market.
const TIER_B = new Set([
  "IR", "SY", "KP", "CU", "RU", "SD",
  "BY", "VE", "MM", "AF",
  "BI", "CF", "TD", "CG", "CD", "ER", "IQ", "LY", "SO", "SS", "YE",
]);

// Sanctioned regions inside a country, so their visitors get the sanctions
// notice rather than the general one. Netlify reports a
// subdivision code and name, and the code's shape varies by country, so both
// are matched.
const TIER_B_REGIONS: Record<string, { codes: string[]; names: string[] }> = {
  UA: {
    codes: ["43", "UA-43", "40", "UA-40", "14", "UA-14", "09", "9", "UA-09"],
    names: ["crimea", "krym", "sevastopol", "donetsk", "luhansk", "lugansk"],
  },
};

function inSanctionedRegion(country: string, context: Context): boolean {
  const rule = TIER_B_REGIONS[country];
  if (!rule) return false;
  const sub = context.geo?.subdivision;
  if (!sub) return false;
  const code = String(sub.code ?? "").toUpperCase();
  const name = String(sub.name ?? "").toLowerCase();
  if (code && rule.codes.some((c) => c.toUpperCase() === code)) return true;
  return !!name && rule.names.some((n) => name.includes(n));
}

const page = (reason: string) => `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BARAKA Invest</title>
<style>
  :root { color-scheme: light; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #00348C; color: #ffffff; min-height: 100vh;
    display: flex; align-items: center; justify-content: center;
    font-family: Georgia, "Times New Roman", serif; padding: 24px;
  }
  .card { max-width: 540px; text-align: center; }
  h1 { font-size: 22px; letter-spacing: 0.18em; font-weight: 400; margin-bottom: 8px; }
  h1 span { color: #FED608; }
  .rule { width: 46px; height: 2px; background: #FED608; margin: 26px auto; }
  h2 { font-size: 19px; font-weight: 400; line-height: 1.45; margin-bottom: 18px; }
  p {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 14.5px; line-height: 1.65; color: rgba(255,255,255,.82); margin-bottom: 14px;
  }
  a { color: #FED608; }
</style>
</head><body>
  <div class="card">
    <h1>BARAKA <span>INVEST</span></h1>
    <div class="rule"></div>
    <h2>Our research is not available in your location.</h2>
    <p>${reason}</p>
    <p>If you believe you are seeing this in error, or you are an institution
       enquiring from a jurisdiction we serve, write to
       <a href="mailto:sales@barakainvest.com">sales@barakainvest.com</a>.</p>
  </div>
</body></html>`;

const REGULATORY =
  "BARAKA Invest publishes investment research on a restricted basis. We do not " +
  "currently distribute it into this jurisdiction, and are expanding market by " +
  "market as each is cleared.";

const SANCTIONS =
  "We cannot make this material available in this jurisdiction under applicable " +
  "sanctions law.";

const blocked = (reason: string) =>
  new Response(page(reason), {
    status: 451,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });

export default async (_request: Request, context: Context) => {
  const country = context.geo?.country?.code?.toUpperCase() ?? "";

  if (country && (TIER_B.has(country) || inSanctionedRegion(country, context))) {
    return blocked(SANCTIONS);
  }

  if (ALLOWED.has(country)) return; // served: on to the password gate

  // Every other country, and an origin that cannot be determined: blocked.
  return blocked(REGULATORY);
};

export const config = { path: "/*" };
