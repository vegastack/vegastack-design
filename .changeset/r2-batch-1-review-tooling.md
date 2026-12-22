---
"@vegastack/ui": patch
"@vegastack/design": patch
"@vegastack/design-tokens": patch
---

🛠 `vegastack-design rename --map r2` says where each `sheet-cancel` button stood and what to add, since the Drawer footer no longer holds it at the start. 19 registry items that import an npm package without naming it (`input` and `textarea` among them) now name it, and `verify-registry-deps` checks it. The contrast gate and the phone's `hero.dart` read the hero grounds from `utilities.css`, so an edit there is the one that is checked.
