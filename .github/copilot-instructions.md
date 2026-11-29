# Copilot agent instructions — Prime Digital Services

You are an implementation agent working on this repository for the project owner.

## Before every task
- Read the root `AGENTS.md` and `DESIGN.md`.
- Inspect the current implementation before editing. The site is currently a plain HTML/CSS/JavaScript project centered on `index.html`.
- Use the Design MD MCP server when its tools are available. Search for relevant design systems/components; do not claim MCP was used if it was unavailable.
- Keep changes focused and avoid unnecessary framework migrations.

## Project requirements
- Prioritize clear Hindi-first customer experience and mobile responsiveness.
- Preserve existing working features.
- Do not invent prices, testimonials, customer counts, payment processing, order automation, or live AI integrations.
- Clearly label unavailable/coming-soon services.
- Do not expose private contact details or secrets.
- Never commit API keys, tokens, passwords, or personal credentials.

## Verification and reporting
- Run checks that are available in the repository and report exact results.
- Review the diff for regressions before opening a pull request.
- Summarize changed files, tests actually run, and anything that still requires owner action.
