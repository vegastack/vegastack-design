---
"@vegastack/ui": patch
---

🐛 A deleted or former mention leaves a copy or a Markdown export with no real id, like a restricted
one: deleted reads "Deleted `<noun>`", a former one keeps the words the reader already sees, and
the id is the opaque `restricted:` token (`mentionAsShown`, `markdownAsShown`).
