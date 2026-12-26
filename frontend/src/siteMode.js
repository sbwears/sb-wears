// While true, the live site shows the Coming Soon page instead of the shop.
// Admin pages and the payment-result page keep working.
//
// To open the shop: change `true` to `false` below and deploy, or set
// REACT_APP_COMING_SOON=false in Vercel and redeploy.
// It is always off when running locally with `npm start`.
const ENABLED = true;

export const COMING_SOON =
  process.env.NODE_ENV === "production" &&
  (process.env.REACT_APP_COMING_SOON ?? String(ENABLED)) !== "false";

// Paths that stay open while the shop is closed.
export const OPEN_PATHS = ["/admin", "/PaymentSuccess"];
