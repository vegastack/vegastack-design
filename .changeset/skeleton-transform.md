---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🐛 **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone. A linked `Card pattern="mesh"` shows its hover and focus fill again.
