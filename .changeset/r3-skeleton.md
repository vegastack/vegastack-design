---
"@vegastack/ui": patch
---

🔧 **`Skeleton` is valid inside text.** It is a `<span>` drawn as a block, not a `<div>`: inside a `<p>` the browser moved the `<div>` out of the paragraph and React failed to hydrate (error #418). Sizes and classes you pass still win; a ref typed for a `div` becomes one for a `span`.
