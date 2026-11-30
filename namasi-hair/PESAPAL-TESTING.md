# Pesapal integration tests

These are local mock tests only. No real credentials, network payment requests, registration, transaction or funds movement.

- PASS: Server totals ignore forged browser amount, unit price and currency.
- PASS: Unknown products, destinations, unapproved variants, duplicate lines and invalid quantities rejected.
- PASS: Shipping and single-rate tax calculated correctly in integer minor units.
- PASS: Order persists before payment submission; billing details and correct total submitted to sandbox host.
- PASS: Same-quote ready retry returns existing payment URL without creating another transaction.
- PASS: Authenticated provider verification accepts null-field error objects and hides customer details.
- PASS: Delayed pending/completed notifications cannot regress completed/reversed state.
- PASS: Forged tracking and provider amount/currency/reference mismatches never report paid.
- PASS: Expired quote cannot be charged.
- PASS: Off-provider redirect is rejected.
- PASS: Ambiguous payment submission is locked rather than blindly submitted a second time.
- PASS: Live mode fails closed without explicit approval.
- PASS: Unset activation flag leaves both UI configuration and checkout inactive.
- PASS: Cross-origin checkout, wrong method and non-JSON submission rejected.
- PASS: API quote endpoint stores a reviewed server-priced checkout snapshot.
- PASS: IPN acknowledgement is returned only after independent matching status verification.
- PASS: Forged IPN payload cannot mark an unrelated order paid.
- PASS: Distributed-store-backed checkout request limit enforced.

Real merchant sandbox/live tests, Vercel deployment, actual IPN delivery and account-specific currencies/payment methods remain unverified. Read PESAPAL-SETUP.md.

## Browser mock tests

- PASS: Checkout reviews independent server KES total, delivery and tax; no browser prices submitted.
- PASS: Changing cart quantity invalidates reviewed quote.
- PASS: Confirmed checkout submits billing details and routes to expected Pesapal sandbox host (mock only).
- PASS: Active payment dialog fits 320/390/768/1440 widths and remains scrollable.
- PASS: Disabled merchant config shows an honest inactive notice and hides checkout fields.
- PASS: Provider-verified completed, pending, failed and reversed states have distinct messages.
- PASS: Mismatched server verification does not display payment success.
- PASS: Cancellation return and missing tracking data do not claim a verified refund or cancellation.
- PASS: No JavaScript errors in browser payment-flow tests.

Screenshots inspected separately. No real provider request or transaction was made.
