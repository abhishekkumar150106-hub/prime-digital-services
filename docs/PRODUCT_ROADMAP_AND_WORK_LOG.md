# Prime Digital Services — Product Roadmap & Work Log

## Verified status — 2026-12-06

Repository: `abhishekkumar150106-hub/prime-digital-services`  
Default branch: `main`  
Latest verified main commit: `a9ac14edde393490a89a7b8304a778bd84177eb1`  
Repository visibility: **Public on GitHub**. The website itself has not been approved for public release.

### Completed in this session
- PR #6 merged to `main` as commit `c0a2a062e8a9fa50ceb5bda0a60777f0975ef1f6`.
- Fixed the broken inline JavaScript separator, malformed CSS line breaks, Text Cleaner regex escapes, and Telegram header/hero modal wiring.
- Confirmed the Telegram navigation link now opens the existing order modal and does not navigate to a missing anchor.
- GitHub Actions `Site quality checks` passed on the merged main commit.
- PR #5 visual refresh branch was rebased onto the main commit that includes the Writing Checker. The new static CI run is in progress; desktop/mobile visual review is still pending.
- PR #2 Writing Checker feature and its static interaction checks were rebased onto current main. Its new CI run must be checked before merge.

### Current verified open work
- PR #5 — premium light visual refresh: open draft. Static checks passed on the first rebase; a further CI run after the Writing Checker merge is in progress. No real desktop/mobile browser review has been completed. Do not merge until visual review confirms readability, layout, and existing controls.
- PR #2 — free Hindi/English Writing Checker: merged as `a9ac14edde393490a89a7b8304a778bd84177eb1` after its static interaction test passed. The tool is rule-based and runs locally in the browser; it is not a full AI grammar service.
- No new public preview URL or deployment has been verified. Do not invent or promise one.

### Prioritized remaining backlog
1. Complete desktop and mobile visual review of PR #5; correct any contrast, overflow, or control issues before merge.
2. Verify PR #2 CI result and review the Writing Checker page on desktop/mobile before merge.
3. Test sign-up, login, logout, order submission, order history, reviews, and admin status updates in a real browser with authorized test accounts.
4. Verify the live Supabase schema, RLS policies, RPC authorization, and migration state. Repository files alone do not prove live database configuration.
5. Add customer-visible Diamond transaction history and safe debit/purchase/refund flows only after server-side ledger, authorization, idempotency, and payment verification are proven.
6. Pay Later is **not implemented** in the inspected website flow. Do not build or activate it until the owner approves a single policy for eligibility, limits, repayment, overdue handling, and compliance.
7. Prime Assist's optional Claude proxy remains disabled unless Netlify environment variables explicitly enable it. It cannot access customer accounts, orders, payments, or wallet records.
8. Verify Netlify connection, environment settings, and preview/deployment status without deploying or exposing secrets.
9. Confirm whether the owner wants the GitHub repository made private. It is currently public; do not change visibility without explicit approval.

### Owner decisions still required
- Confirm the final Diamonds conversion rate, pack pricing, and per-service/per-page charges; existing proposals conflict.
- Confirm whether to proceed with Pay Later and, if so, approve its policy before implementation.
- Confirm whether to change GitHub repository visibility from public to private.
- Approve any eventual public deployment separately after all QA is complete.

Last reviewed: 2026-12-01

## Verified repository state

Repository: `abhishekkumar150106-hub/prime-digital-services`
Default branch: `main`

The current site is a single-page Hindi-first HTML/CSS/JavaScript website in `index.html`. The repository README describes Supabase Auth, customer orders, order history, admin customer/order/review views, and a local static QA script at `scripts/audit-site.mjs`.

### Diamonds Wallet — partly present in the website code

Verified in `index.html`:
- Customer account area displays a Diamond balance by reading `diamond_wallets.balance` for the signed-in user.
- The customer-facing page currently describes an introductory offer of ₹20 for 300 Diamonds and gives 10 Diamonds per page as an example.
- Admin UI supports manual Diamond credit after the admin verifies payment.
- The admin flow calls `pds_admin_credit_diamonds` with a generated request UUID and displays the credited amount and new balance.
- The website code alone does not prove that the required database tables, RPC functions, permissions, or idempotency protections are correctly deployed. These must be checked in Supabase before real credits are issued.

### Prime Assist — visible assistant UI, not yet verified as a connected AI agent

Verified in `index.html`:
- A customer-support chatbot panel and an order-assistant flow are present.
- The support chatbot is described as helping with services, prices, and order steps, and explicitly says it cannot automatically check payment or order status.
- Do not describe it as a fully connected AI agent until its actual response logic and any model/API integration are verified.

### Pay Later Credit — not found in the inspected website code

The inspected `index.html` contains no clear Pay Later customer balance, credit-limit, repayment, or outstanding-debt workflow. Treat Pay Later as not implemented until code and database evidence proves otherwise.

## Product rules to preserve

1. Keep **Diamonds Wallet** and **Pay Later Credit** as two separate but connected systems.
2. Wallet balance means prepaid Diamonds available to spend. Pay Later means a separate credit liability / outstanding amount. Never combine the two balances or use one ledger to silently change the other.
3. Every credit, debit, adjustment, repayment, and reversal must have an auditable transaction record, server-side authorization, and duplicate-request protection.
4. Never let a customer self-credit Diamonds or approve their own Pay Later limit.
5. Verify payment before manually crediting prepaid Diamonds. Do not store payment card data, UPI PINs, OTPs, or passwords.
6. Show customers clear transaction history, current wallet balance, and (when Pay Later exists) separate credit used, amount due, due date, and repayment history.
7. Keep customer data private; use Supabase Row Level Security and server-side permission checks. Never put service-role keys or private secrets in browser code.

## Historical pricing ideas — proposals only, not production settings

These numbers were discussed as ideas and must not be treated as final prices without owner approval:
- Initial exchange idea: ₹1 = 1 Diamond.
- Possible later exchange idea: ₹2 = 1 Diamond.
- Introductory pack idea shown in current site: ₹20 = 300 Diamonds.
- Example usage idea: 10 Diamonds per page.
- First trial free, later trials charged.
- Proposed Pay Later examples: new customers ₹20 / 300 Diamonds; trusted customers ₹50 / 600 Diamonds; maximum 2 pending orders; 7-day repayment.

These proposals conflict in places (for example, ₹1 = 1 Diamond versus ₹20 = 300 Diamonds). Confirm a single published pricing policy before implementing checkout, automated credits, or Pay Later.

## Next implementation sequence

1. Audit existing Supabase schema, migrations, RLS policies, and RPC functions. Confirm the wallet balance and admin credit workflow are safe before using real payments.
2. Add or verify a wallet transaction ledger and customer-visible wallet history; enforce server-side balance changes and idempotency.
3. Design Pay Later as its own account/ledger with explicit limits, eligibility, approval, due dates, repayments, overdue handling, and admin audit history. Do not activate it until the rules and compliance requirements are approved.
4. Verify Prime Assist response logic and define the permitted tasks it can perform. It must not claim to have checked a payment or order unless it actually queried an authorized backend source.
5. Run `node scripts/audit-site.mjs`, then test account flows, wallet reads, admin credits, order submission, and mobile layout. Static QA does not replace authenticated backend tests.
6. Fix only confirmed defects and preserve working site features.
7. Keep the repository and app in development/review. **Do not publish, deploy, or make the site public without the owner's explicit approval.** Do not spend paid credits or upgrade any service.
8. Continue all source-code work from this GitHub repository. Do not assign new work to Lovable or rely on its private preview link.

## Work history / responsibilities

| Worker / tool | Responsibility | Current evidence / status |
|---|---|---|
| ChatGPT | Central Manager: inspect code, plan changes, review security, coordinate tasks, and report verified outcomes | Active in this work session |
| GitHub | Source repository, code review, documentation, and version history | Repository access confirmed; this roadmap is maintained here |
| Apper | Visual app builder / app workspace | Daily free-message limit was reached on 2026-12-01; no paid upgrade authorized |
| Canva | Design assets when a concrete design task is assigned | Availability/connection must be checked before assigning work |
| Lovable | None for this project | **Removed from the active worker lineup by owner instruction. Do not use or assign work. Existing Lovable project is left untouched as an archive; no deletion or publishing performed.** |

## Change log

- 2026-12-01: Inspected README and relevant sections of `index.html`. Confirmed partial Diamond Wallet UI and manual admin credit flow; confirmed visible chatbot UI; Pay Later implementation not found in inspected page code. Recorded roadmap and verification requirements.
- 2026-12-01: Per owner instruction, removed Lovable from active project work. Future development is to continue from the GitHub repository; the old Lovable project was not deleted or published.
