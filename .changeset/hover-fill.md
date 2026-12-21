---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🐛 **Cards answer hover with a background fill only** (MOT-20, operator 2026-12-22). `Card`, `PreviewCard`, `TemplateCard`, `AgentCard`, Home's starter cards and `get-app-01` no longer widen, lift, move or gain a shadow. The `lift` props of `Card` and `PreviewCard`, and the `hover-lift` and `hover-lift-fill` utilities, are deprecated: they give the same plain fill and go in R3. `MediaCard` keeps the place of its ⋯, so the title no longer shifts when it shows.
