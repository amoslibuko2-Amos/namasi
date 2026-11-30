# Template testing

Both sites were tested in a local Chromium browser. This is not a live Vercel deployment or payment/email-delivery test.

- 28 HTML pages checked for page titles, one primary heading, image descriptions and valid local links/assets.
- Every page checked at 320, 390, 768 and 1440 pixel widths: no horizontal page overflow found.
- Catalogue category filters, search and no-results state tested.
- Mobile menu opening and Escape-to-close tested.
- Demo bag / sourcing shortlist additions, quantity updates and text downloads tested.
- Form validation, enquiry-summary generation and text downloads tested. No enquiry is transmitted by the demo.
- Furniture service preselection tested.
- No browser JavaScript errors during these checks.
- Desktop/mobile home layouts and desktop catalogue/contact layouts inspected for missing content, clipping and overlap. Screenshots were captured after image decoding.

Unverified: live hosting configuration, real devices and non-Chromium browsers, final product data, image licensing/model rights, real checkout, real form delivery, shipping/taxes, CMS editing, legal compliance and owner-approved content. Refer to each README before commercial launch.

## Namasi image update
The updated hair pages were rechecked at all four widths. All four supplied PNGs are preserved byte-for-byte; old stock JPEGs are removed. Homepage desktop/mobile and collection previews show the supplied imagery without cropping or overlap. Supplied Instagram destinations are linked directly; Instagram availability/login requirements were not verified. Furniture source files were confirmed unchanged by file hashes.

## Pesapal addition
Namasi now includes configurable Pesapal API 3 code and a payment status page. All 28 pages passed repeat link/image/heading, 320/390/768/1440 responsive and existing interaction checks. The payment integration passed 18 local server mock checks and 9 browser mock checks; details are in `namasi-hair/PESAPAL-TESTING.md`. Payment dialog and status-page screenshots were inspected. These are code/mock checks only: no keys were supplied, no IPN registration was executed, and no real transaction occurred. Vercel deployment and merchant-specific sandbox/live acceptance testing remain required.
