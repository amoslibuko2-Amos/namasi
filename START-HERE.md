# Two independent websites — start here

Your updated scope replaces the proposed parent/group website with **two separate sites**:

1. `namasi-hair/` — Namasi Luxury Hair: beauty-led shopping template.
2. `inside-blueprint/` — Inside Blueprint: furniture, interiors and service-enquiry template.

No parent brand, Privé Lux Finds, group homepage or founder profile is included. Both folders are independent deployable websites, each with its own pages and assets.

## Fastest deployment
Use a separate GitHub repository and Vercel project for each folder. Upload the contents of the chosen folder to the repository root, import it into Vercel, choose **Other**, and deploy without a build command. Read each website's `README.md` for exact steps.

Alternatively, use one repository containing both folders and import it into two Vercel projects with different Root Directory settings. This still produces two independent websites.

## Scope and honesty
These are polished website templates, **not completed commerce/CMS installations**. Namasi now includes configurable Pesapal payment functions, inactive until merchant setup. Responsive pages, catalogue filters, individual detail pages, a temporary demo bag/shortlist, quantity controls, native FAQs, contact-form validation and downloadable enquiry summaries are included. For Namasi, server-priced Pesapal checkout and durable order/payment records are included once securely configured; no real merchant payment has been tested. Inventory, automatic emails, verified delivery markets, translations, currency conversion, analytics, approved legal policies and non-technical admin editing remain unconfigured. Furniture remains enquiry-based. Each README explains the production roadmap.

Namasi uses the four customer-supplied images and supplied Instagram links; its original stock hair photos have been removed. Inside Blueprint retains its original stock interior inspiration, not completed client projects. All hair prices and product options are illustrative. Furniture pieces are quotation-only inspiration. No identity, contact details, supplier, founder biography or geographical operations have been invented.

The selected palette and layout follow the brief's quiet-luxury direction: burgundy/ivory for hair; olive/stone with restrained gold for furniture. Each has its own navigation and customer journey.

## Latest addition: Pesapal
Namasi now includes Pesapal API 3 payment code via Vercel Node functions. Payment remains inactive until merchant setup. Read `namasi-hair/PESAPAL-SETUP.md` before activation; it requires secure Vercel environment variables, Upstash order storage, registered IPN and approved server catalogue/delivery/tax configuration. The earlier frontend-only payment limitation has been replaced by this configurable integration, but no real merchant transaction has been tested. Furniture remains unchanged.
