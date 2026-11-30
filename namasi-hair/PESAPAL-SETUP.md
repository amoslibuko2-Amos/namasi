# Pesapal setup — Namasi Luxury Hair

## What was added
A Pesapal API 3.0 integration using Node.js Vercel Functions, with server-side totals, supported-destination checks, a hosted Pesapal payment redirect, an independently verified return page, a public IPN endpoint and durable order records in Upstash Redis. Your HTML/CSS/JavaScript design, supplied images and Instagram links remain. The furniture website is unchanged and still enquiry-based.

**Payment code is included, but no merchant account is connected and no real transaction has been tested.** Checkout is disabled by default. There are no real credentials in this package. Do not paste secrets into chat or commit them to GitHub.

## 1. Deploy Namasi to Vercel
Upload this folder's contents to the Namasi GitHub repository and import/update that project in Vercel. Framework preset: **Other**; Node.js: **22.x**; no build command; no custom output directory. Vercel detects the `api/` server function. The static pages still work without payment setup. A plain static host/Live Server can preview the design but cannot execute the Node payment API.

Use a stable owner-approved HTTPS domain or Vercel project domain. Do not register an invented domain. `SITE_URL` must be that exact origin, without a path. The configured origin must match where visitors open the site; other preview domains cannot start checkout.

## 2. Get private merchant credentials
Create/use the owner's Pesapal merchant/developer account. Obtain **sandbox** API 3 consumer key and secret first. Your live merchant account needs Pesapal approval. Methods such as M-Pesa/cards and accepted currencies depend on the merchant configuration; this code does not promise a particular method or country.

## 3. Add durable order storage
Create an owner-controlled **Upstash Redis** database (available through Vercel Marketplace or Upstash). Add its REST HTTPS URL and REST token privately in Vercel. The database stores quote snapshots, order/customer records, checkout claims and verified payment states. Review provider charges, regions, data-processing terms and retention. It is intentionally required: Vercel function memory/files are not durable order storage.

## 4. Set Vercel environment variables
In the **Namasi project → Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `PESAPAL_ENABLED` | `false` initially; `true` only after the complete configuration is in place |
| `PESAPAL_ENVIRONMENT` | `sandbox` initially; later `live` with separate approved credentials |
| `PESAPAL_CONSUMER_KEY` | Your private API consumer key |
| `PESAPAL_CONSUMER_SECRET` | Your private API consumer secret |
| `PESAPAL_IPN_ID` | Registration ID for this site's public IPN URL, in the same sandbox/live environment |
| `SITE_URL` | Exact approved HTTPS website origin |
| `UPSTASH_REDIS_REST_URL` | HTTPS URL of your Upstash Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Private Upstash REST write token |
| `PAYMENT_CATALOG_JSON` | Owner-approved product/variant prices and delivery/tax settings in the format below |
| `ORDER_RETENTION_DAYS` | Documented retention period, 7–365 days; default 30 |
| `PESAPAL_LIVE_APPROVED` | `false` for setup; `true` only after the live launch checklist is accepted |

Set the appropriate Vercel environment scope and **redeploy** after changes. Never put the keys/token in `assets/data.js`, HTML, a public file or GitHub. `.env.example` has blanks only. `.env.local` is ignored by Git; keep it on a trusted local machine only.

## 5. Register the public IPN URL
The endpoint is your actual approved `SITE_URL` followed by `/api/pesapal?action=ipn`.

Register it with Pesapal API 3 **URLSetup/RegisterIPN**, using `ipn_notification_type: POST`. Registration is specific to sandbox or live. A helper is included: put the mode, site URL and private credentials in a local `.env.local`, then run `npm run register:ipn` in this project. This helper only registers the deployed endpoint; it does not charge anyone. Copy the returned `ipn_id` into Vercel's `PESAPAL_IPN_ID`, enable sandbox and redeploy. Never run the helper from a public website endpoint.

Make sure Vercel Deployment Protection does not prevent Pesapal from reaching the production IPN URL. Do not expose a tunnel from your local machine. For owner testing, use the deployed HTTPS endpoint.

## 6. Configure actual server prices
`payment-catalog.example.json` is **sandbox-only sample data**, not a real price list or delivery/tax policy. Its USD numbers intentionally match the old demo listings; they do not adopt or convert text printed in your images. For sandbox, you may copy the JSON contents to `PAYMENT_CATALOG_JSON`. For live, replace it with confirmed products, prices, variants and delivery/tax settings.

- `version`: change whenever pricing/availability/fees change; previously generated quotes then expire.
- `currency`: a currency actually approved on your Pesapal account. KES and USD are supported by the code; **there is no exchange-rate conversion**. If using KES, enter actual KES prices—not the old USD amounts relabelled as KES.
- `products`: keys must match the IDs used in `assets/data.js`. Each item needs an approved `name`, positive integer `priceMinor`, `active: true` and an explicit `variants` array.
- `priceMinor`: hundredths of the selected currency; e.g. KES 12,000 is `1200000`. Zero/negative amounts and client-provided prices are not accepted.
- `variants`: exact strings generated by the front-end detail dropdowns, including an empty string only if a no-variant selection is a valid sellable item. The current demo variants must be replaced/approved before live use. “Custom colour enquiry” is deliberately not allowed in the sample payment catalogue.
- `shipping`: ISO two-letter country keys with an approved delivery `label`, integer `feeMinor` and integer `taxBasisPoints`. Unconfigured destinations cannot check out.
- Tax is a simple single rate on items + delivery. It does not handle jurisdiction-specific exemptions/inclusive taxes or complex tax rules. Have qualified advice validate this model or replace it before live use.
- This is an approved catalogue, **not inventory management**. Set products inactive when unavailable; there is no stock reservation or automatic allocation. Do not accept more orders than you can fulfil.

The browser's existing product-card USD prices remain illustrative. The checkout explicitly reviews the server's actual currency, line prices, delivery, tax and exact charged total before payment. For live launch, also update visible HTML/cards/data and variant controls to match the server configuration.

## Payment flow and verification
1. Open the bag, fill checkout details and choose a configured delivery country.
2. Review a 15-minute server-calculated quote. Prices/fees/currency never come from a trusted browser amount.
3. Confirm the exact total. The server stores a unique merchant order before submitting to Pesapal.
4. Continue to the Pesapal-hosted HTTPS payment page. Only the expected sandbox/live Pesapal host is accepted.
5. The return page and IPN handler query **GetTransactionStatus** on the server. Merchant reference, tracking mapping, amount and currency must match the stored order. Only then can a payment be shown as verified completed.
6. Repeat IPNs are handled without duplicate fulfilment. Atomic status updates prevent a delayed pending result from overwriting a completed or reversed state.

No signed-webhook format is assumed; incoming IPN fields are not payment proof. The handler rechecks with authenticated Pesapal API calls. There is no automatic fulfilment, stock reservation, email receipt, CRM, dashboard, refund button or cancellation service in this integration. Review/manage orders in your secured database and Pesapal merchant account. Customer card data never touches this frontend.

## Recovery and operations
Quotes expire after 15 minutes; orders expire according to retention. Configure retention and reconciliation for your accounting/legal requirements. If a network/storage error occurs after submission, do not blindly create another payment. Keep the merchant reference, search/reconcile it in Pesapal, and restore the tracking mapping/order record under authorised support procedures. Same-quote retries reuse a stored ready redirect rather than create another order; an ambiguous submission is locked for review. A shopper manually creating a brand-new quote after an ambiguous error can still cause duplicate payments—merchant reconciliation remains essential.

Returning through the cancellation URL is **not** proof that a transaction was cancelled/refunded. Pending, failed, reversed and unverifiable results are shown without claiming payment success. Order-status responses contain no customer identity/contact/address details; the unpredictable reference and tracking ID function as lookup capabilities and should not be publicly shared.

Contact enquiry forms still create downloads only. They are separate from the activated payment flow, which does send/store checkout data. Update the draft privacy/terms with registered business details, processor agreements, retention and approved commercial policies before live checkout.

## Before live activation
- Confirm merchant approval, payment routes and settlement/charge/refund currencies with Pesapal.
- Replace all demo products/variants/prices; approve actual stock, destinations, delivery fees and tax rules.
- Approve/publish final terms, privacy, returns, cancellation, contact details and service expectations.
- Test sandbox success, failure, pending, leaving checkout, duplicate callbacks/IPNs and reconciliation.
- Verify database writes and server validation, including amount/currency mismatches.
- Test a controlled live transaction and required cancellation/refund workflows with owner authorisation.
- Confirm real customer notifications/merchant order monitoring and fulfilment processes; these are not automated here.
- Switch all credentials and IPN registration to live, set `PESAPAL_LIVE_APPROVED=true`, then enable live only after accepted testing.
- Configure appropriate Vercel firewall/WAF and monitor rate limits, costs and order-storage expiry.

## References and verification limits
API shape was cross-checked against official Pesapal indexed documentation and the API 3 Postman reference. Some official pages blocked full-page retrieval. Review the current merchant documentation before live deployment:
- https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/submitorderrequest
- https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/registeripnurl
- https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/gettransactionstatus
- https://documenter.getpostman.com/view/6715320/UyxepTv1

Local code/mock and browser checks are not real Pesapal transaction testing. No credentials were provided, no merchant registration was performed and no funds were moved by creating this package.
