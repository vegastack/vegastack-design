---
"@vegastack/ui": minor
"@vegastack/design": minor
---

⚠️ **`Shell` no longer animates a page change.** Its `routeKey` prop is gone: delete it. The entrance faded a page that was already on screen, so every page change flashed white. A new page or its skeleton is now there at once.
