---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🐛 **Nothing flashes on a page change or while loading.** On a route change the frame now swaps at once: the browser's default cross-fade of the whole window is off, the old page fades out in place before the new one fades in, and on a phone the global bar, tab bar and floating actions are layers of their own that a page never passes over. `startViewTransition` (`use-view-transition`) still cross-fades. **`skeleton-sweep`** moves its band by `transform`: its clock on the root repainted the whole page on every frame while one skeleton showed. Skeletons that load together still sweep together. `--vs-sweep-x` is gone.
