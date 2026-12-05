# Prime Digital Services — Product Roadmap & Work Log

## Verified status — 2026-12-06

Repository: `abhishekkumar150106-hub/prime-digital-services`  
Default branch: `main`  
Latest verified main commit: `a38ef82ce928f7d4f46ae9b4e619dab0c97967f6`  
Repository visibility: **Public on GitHub**. Website deployment is not approved and no current preview URL has been verified.

### Completed and merged
- PR #6 — repaired the broken inline JavaScript/CSS, Text Cleaner escaping, and Telegram modal links.
- PR #2 — added the browser-based Hindi/English Writing Checker. This is rule-based, not a full AI grammar service.
- PR #7 — clarified project governance: ChatGPT is Central Manager; Claude is read-only auditor unless the owner explicitly delegates a task. Corrected the README's repository visibility statement.
- PR #8 and PR #12 — improved Diamond admin-credit idempotency. The pending request ID is persisted for same-tab retries using a hashed payload fingerprint, and cleared after confirmed success so a later intentional credit can proceed.
- PR #11 — added customer-facing latest-10 Diamond transaction history, scoped to the signed-in user's ledger rows, and removed unapproved ₹20/300 Diamonds and 10 Diamonds/page pricing from customer copy.
- Static GitHub Actions checks passed on the merged commits above.

### Current open work
- PR #14 — premium light visual refresh rebased onto the latest main. Static CI is pending. It remains a draft because real browser preview and desktop/mobile visual review have not been completed.
- Claude's independent audit is expected from the owner; no Claude audit report has yet been verified in this repository.

### Remaining backlog (priority order)
1. Obtain a real non-production preview and complete desktop/mobile visual QA for PR #14 before merging.
2. Verify Supabase migrations are applied in the actual project, then test customer ledger RLS and admin credit RPC with authorized test accounts.
3. Test registration, login, password reset, logout, order submission/history, review moderation, and admin order status updates in a real browser.
4. Verify Netlify integration, environment variables, and preview status without deploying or exposing secrets.
5. Review Prime Assist behavior and ensure it never claims to check account/order/payment data without a trusted authorized backend lookup. The optional Claude proxy must remain disabled unless the owner approves paid API use.
6. Pay Later is **not implemented**. Keep it separate from Diamonds and do not implement or activate it until the owner approves eligibility, credit limits, repayment terms, overdue handling, and compliance requirements.
7. Confirm final Diamond conversion and service pricing before displaying or collecting payment. Current unapproved proposed figures have been removed from customer-facing copy.
8. Confirm whether the owner wants GitHub repository visibility changed from public to private. Do not change this setting without explicit approval.
9. Public deployment remains blocked pending full QA and explicit owner approval.

### Security and release constraints
- Never deploy/publish without the owner's explicit approval.
- Never spend paid credits or enable paid API usage without approval.
- Never run live database migrations or destructive data changes without approval.
- Never collect photos, location, or personal data secretly; collection must be disclosed and consent-based.
- Never expose secrets, customer credentials, or service-role keys in browser code or GitHub.

Last reviewed: 2026-12-06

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
