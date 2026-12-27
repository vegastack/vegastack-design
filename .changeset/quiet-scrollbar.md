---
"@vegastack/design-tokens": patch
---

🐛 With reduced motion a page no longer keeps a processor core busy: the scrollbar's colour is mixed in oklab, the space the browser moves it in, so each element moves once instead of starting the ones inside it again and again. The colour itself is the same.
