---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🔧 Sales screen-check fixes (polish Phase B, 16-12-2026).

- [Contact Value](/docs/components/contact-value): an email breaks after `@` and before each `.`, and
  mid-word only where a single part still can't fit, wherever it is shown.
- [Record Overview](/docs/components/record-overview)'s People Strip: a person with no role is one centred line — name,
  last touch and strength — never an empty role row.
- [Breadcrumb](/docs/components/breadcrumb-cascade): a step marked `tab` is a tab of the step before
  it, so the compact trail's way back goes past that record ("‹ Leads" on a lead's Activity).
- Tokens: `dist/stages.dart` (`DesignStages`), the pipeline stage hues and Won's green for the
  Flutter app.
