# Namasi Luxury Hair — updated with Pesapal

Independent HTML/CSS/JavaScript website, now including a Node.js Vercel Function for Pesapal API 3 checkout. Your four supplied Namasi images and Instagram links are preserved. No parent-brand site is introduced. Inside Blueprint is unchanged.

## Deploy
Upload this folder's contents into the Namasi GitHub repository root. Import/update that project on Vercel; choose **Other**, Node **22.x**, no build command, no custom output directory. The root contains `index.html`, `assets/`, `api/`, `lib/` and `package.json`. Vercel detects the Node payment function; it is not available on plain static hosting.

For one repository containing both website folders, create two independent Vercel projects with the appropriate Root Directory. Do not change the furniture project's settings for the hair payment integration.

## Payments
**Read `PESAPAL-SETUP.md` first.** Payment integration is inactive by default. It needs privately configured merchant credentials, a registered public IPN, approved server prices/delivery/tax settings and durable Upstash order storage. Live mode remains locked until explicit owner approval. No transaction has been tested with a real merchant account. Do not publish or send secret keys.

Product cards and variants still contain sample data. Checkout shows the approved server-calculated charge separately. Update all visible prices/variants and final legal policies before commercial launch.

## Included website features
Responsive homepage, collection filters/search, six product detail pages, story, guide/FAQ, contact form, draft legal pages, supplied-image gallery, supplied Instagram links, temporary bag quantities and enquiry downloads. Pesapal adds a reviewed payment total, hosted payment redirect, verified status page and server IPN/order records once configured.

## Editing
- `assets/styles.css`: visual design and responsive rules.
- HTML pages and `assets/data.js`: visible content and sample catalogue; update both consistently.
- `assets/images/`: exact customer-supplied PNGs. No old stock hair photos remain.
- Vercel `PAYMENT_CATALOG_JSON`: approved authoritative payment prices, variants, active products and supported delivery/tax settings. Do not place credentials here or in frontend code.
- `lib/pesapal.js` and `api/pesapal.js`: private server-side payment integration source (no secret values included).

The bag is page-memory only, clearing on navigation/refresh. Download before leaving if using the enquiry route. Contact enquiry forms still do not send emails; a configured `business.email` offers an email draft only. Payment checkout, when enabled, is a separate server-backed flow and stores customer/order data under the configured retention period.

No CMS, stock reservation, automated order email, fulfilment, customer account dashboard, multilingual translation, currency conversion, analytics or refund UI is included. Policies are drafts and need owner/legal approval. `PESAPAL-SETUP.md` explains limitations and the operational launch checklist. Keep GitHub, Vercel, Pesapal, Upstash and domain accounts under owner control.

To preview static design, use a local HTTP server or Live Server. To exercise payment endpoints, deploy to Vercel with sandbox setup or use a suitable Vercel development environment. File-open previews cannot run ES modules reliably.

Before publishing approved content, set actual contact details and domain metadata/sitemap. `SITEMAP-PAGES.txt` lists public page files; the payment status page should not be indexed. Fonts use Google Fonts with system fallbacks; image permissions/current promotions require owner confirmation. See `IMAGE-SOURCES.md`.
