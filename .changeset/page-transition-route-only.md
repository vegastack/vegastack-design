---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
"@vegastack/design": patch
---

🐛 `Shell` animates the page only on a route change. Before, every refresh, revalidation and loading state that finished faded the whole page out and slid it back in, which looked like a flicker. Pass the pathname as the new `routeKey` prop to keep the page transition; without it the page simply swaps.
