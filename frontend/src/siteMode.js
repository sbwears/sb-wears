// While true, sbwears.com shows the Coming Soon page instead of the shop.
// Only the domains listed below are closed: sb-wears.vercel.app, Vercel
// preview links and localhost still show the full shop.
// Admin pages, the payment-result page and the legal pages keep working on every domain.
//
// To open the shop: change `true` to `false` below and deploy, or set
// REACT_APP_COMING_SOON=false in Vercel and redeploy.
const ENABLED = true;

// Domains that show the Coming Soon page.
const CLOSED_DOMAINS = ["sbwears.com", "www.sbwears.com"];

export const COMING_SOON =
  (process.env.REACT_APP_COMING_SOON ?? String(ENABLED)) !== "false" &&
  CLOSED_DOMAINS.includes(window.location.hostname.toLowerCase());

// Paths that stay open while the shop is closed.
export const OPEN_PATHS = ["/admin", "/PaymentSuccess", "/privacy", "/terms"];
