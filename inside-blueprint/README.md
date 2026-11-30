# Inside Blueprint

A standalone, responsive HTML/CSS/JavaScript website. No parent brand, no shared domain routing, no framework, no build dependencies. This folder is one deployable website.

## Deploy from GitHub to Vercel
1. Create a GitHub repository for this website.
2. Upload **the contents of this folder** into the repository root: `index.html`, other HTML pages, `assets`, `vercel.json`, and documentation. Keep folders intact. The homepage must not sit inside an extra nested folder.
3. In Vercel, choose **Add New → Project**, import that GitHub repository.
4. Set **Framework Preset: Other**. Root Directory: repository root. Leave Build Command and Output Directory unset/default; there is no build step. No install command is needed.
5. Deploy. Vercel provides HTTPS and a preview domain. Future GitHub pushes redeploy automatically.
6. Assign an owner-approved custom domain in Vercel → Settings → Domains if desired.

For a single repository containing both websites: create **two Vercel projects**, importing the same repository. Set one project's Root Directory to `namasi-hair` and the other's to `inside-blueprint`. Each gets its own domain and independent deployment. There is no parent website.

## Preview locally
Use a static HTTP server or VS Code Live Server. Opening HTML directly via `file://` will block ES modules in some browsers. If Python is available, run `python -m http.server 8000 --bind 127.0.0.1` in this website's folder, then open `http://localhost:8000`.

## Included
- Home, inspiration catalogue, six individual item pages, services/FAQ, project inspiration, studio story, contact, privacy and terms.
- Mobile-first layouts, keyboard focus, native mobile menu, responsive local images, reduced-motion support.
- Search and category filters, sourcing shortlist, quantity controls and downloadable enquiry summaries.
- Accessible labelled forms, browser validation and honest feedback: enquiries are **not sent** by this template.
- Static page titles/descriptions, basic social metadata, favicon and security headers.

## Important demo limitations
- All collection pieces and project imagery are inspiration only, not a verified supplier catalogue or completed client portfolio. Prices, availability, factory arrangements, logistics, fees and destinations require confirmation.
- The bag/shortlist lives only in page memory: it clears on refresh or navigation. Download the selection before leaving the page. No cookies, analytics or browser storage are used.
- Forms use `method="dialog"` as a safe non-network fallback. JavaScript creates a summary. It never reports an enquiry as sent. No backend, email delivery, CRM or CMS is included.
- Set `business.email` in `assets/data.js` to an owner-approved email address to enable **Open email draft**. The visitor must send that draft in their own email app. This is not automated delivery or a verified submission service.
- Only English and quote-based pricing are included. No unverified multilingual, currency-conversion or worldwide delivery promises.
- Privacy/terms are prominently labelled draft template notices, not legal advice or final approved policies.
- Product imagery is editorial stock inspiration; it is **not verified product photography**. Replace before commercial launch. Hair portraits do not demonstrate actual textures, closures or care-product packaging. Interior photos do not prove completed work, product availability or brand ownership.

## Edit content
- `assets/styles.css`: colours, typography and responsive styling.
- `assets/data.js`: demo catalogue data used by JavaScript and the enquiry summary; business email setting.
- HTML files: visible page content, product cards, prices, page titles and contact copy. **The visible pages are static:** when editing a product in `data.js`, also update its catalogue/home card and individual HTML page to match. This is intentionally simple source editing, not a CMS.
- `assets/images/`: local JPEGs. Keep filenames to replace images without changing links, or update image paths everywhere.
- Replace the year, sample content, policies, actual contact details, verified products and service terms before launch.
- `robots.txt`: append an absolute sitemap URL after your actual approved domain exists. `SITEMAP-PAGES.txt` lists the pages to include. No domain has been invented or registered.
- Add absolute canonical URLs, `og:url` and social image metadata using the approved production domain before launch. Structured product data should only be added after prices and availability are real.

## Production roadmap
A real owner-managed commerce site needs a hosted commerce backend (for example Shopify Storefront or a suitable headless service), secure server-side checkout, legal payment-provider approval, inventory, order emails, cancellation/refund workflows, taxes and verified shipping zones. Never put private API credentials in frontend files. Enquiries need an approved form provider or server endpoint with validation, spam protection, retention rules and delivery testing. Non-technical editing needs a CMS; GitHub source editing is the only editing workflow in this template.

## Photography and fonts
Photographs downloaded from Unsplash; IDs and source URLs are listed in `IMAGE-SOURCES.md`. Verify image rights and suitability for the intended commercial context; do not imply model endorsement. Fonts: Google Fonts (DM Sans, Manrope, Prata), loaded externally with system-font fallbacks. External font requests expose network metadata to Google; self-host licensed font files if you need to avoid that dependency.

## Launch checklist
- Replace illustrative content and use real product/project photography.
- Configure approved contact details and an actual form delivery route.
- Obtain approved privacy, terms, returns, shipping and service policies.
- Test all pages at mobile/tablet/desktop sizes and with keyboard navigation.
- Test the business email draft and/or server-side submission end to end.
- Connect real commerce before advertising checkout; test success/failure/cancellation/refunds.
- Confirm taxes, shipping, payment markets and currencies with qualified advisers.
- Set real production-domain SEO metadata/sitemap; submit only approved content.
- Keep GitHub, Vercel, domain and integration accounts under owner control.
