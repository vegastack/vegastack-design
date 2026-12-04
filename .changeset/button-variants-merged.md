---
"@vegastack/ui": patch
---

🐛 **Button**: `buttonVariants()` returns merged classes, so a link styled with it looks exactly like the Button — an `outline` link keeps its border instead of drawing a transparent one.
