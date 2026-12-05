# Prime Digital Services

Hindi-first digital-services website built with plain HTML, CSS, and JavaScript.

## Development status

This repository is currently **public on GitHub** (verified 2026-12-06). It is for development and review; that does not mean the website is deployed. **Do not publish or deploy the website unless the owner explicitly approves it.** Never commit customer data, passwords, API keys, service-role keys, or other secrets. If private repository visibility is desired, the owner must approve and change that GitHub setting.

## Current implementation in `index.html`

- Responsive Hindi-first landing page and service catalogue.
- Browser-based mini tools with search and category filters.
- Customer email/password sign-up and login through Supabase Auth.
- Customer order submission and order-history display through Supabase.
- Admin area for viewing customers, orders, and reviews, subject to the configured Supabase admin role and database policies.
- Customer reviews are submitted as pending and require admin approval before public display.
- Telegram contact and order hand-off links point to `https://t.me/digitalhelpbala`.
- The page states that online payment is not collected and that customer files are not uploaded through the order form.

## Important integration notes

- Supabase project URL and publishable client key are configured in the page. A publishable key is intended for browser use; database security must be enforced with Supabase Row Level Security and restricted RPC functions.
- Google and Facebook sign-in buttons require their respective Supabase OAuth providers and redirect URLs to be configured before they can work.
- The admin dashboard depends on the database functions and policies used by `is_pds_admin`, `pds_admin_list_users`, and the admin-only order/review operations.
- Do not add service-role keys, passwords, private tokens, or other secrets to client-side files.
- No payment gateway or automatic delivery workflow is claimed as implemented.

## Local review and static QA

Open `index.html` in a modern browser to review the static interface. With Node.js 20+ installed, run `node scripts/audit-site.mjs` to check inline JavaScript syntax, duplicate HTML IDs, broken in-page links, and required page sections. Backend features require internet access and the configured Supabase project.

## Next development priorities

1. Verify the Supabase schema, Row Level Security policies, and admin RPC permissions against the current database.
2. Test sign-up, login, logout, order creation, order history, review moderation, and admin status updates.
3. Test all mini tools and the mobile layout in a real browser.
4. Fix confirmed defects without removing working features.
5. Keep the project private; deployment requires the owner's explicit approval.

## Optional Claude AI for Prime Assist

Prime Assist can call Anthropic Claude through the Netlify function at `/.netlify/functions/prime-assist`. The browser never receives the Anthropic API key. Until the owner explicitly enables it, the function returns a disabled response and the existing local help replies continue to work.

To enable Claude later, add these environment variables in the Netlify site settings (never commit them to GitHub or put them in `index.html`):

- `PRIME_ASSIST_AI_ENABLED=true`
- `ANTHROPIC_API_KEY` — the private key from the Anthropic account.
- `ANTHROPIC_MODEL` — an Anthropic model ID available to that account.

Then trigger a new Netlify deploy. Anthropic API usage may incur charges; keep the feature disabled until the owner has reviewed pricing and deliberately enabled it. The chatbot does not access customer accounts, orders, payments, or wallet records, and must not claim to verify them.
