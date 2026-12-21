---
"@vegastack/design": patch
---

🐛 **`doctor` accepts `text-display-*` and `shadow-overlay` again.** Both were deleted in the reset and came back as the serif display ramp (TYP-22) and the overlay elevation, but the retired list still rejected them, so an app using the documented classes failed its audit. Only the old `--shadow-overlay` variable stays retired. A test now fails when a retired rule matches anything the current tokens define.
