---
"@vegastack/ui": patch
---

🔧 Menus, dropdowns and table cells open sooner: a press no longer makes the browser restyle nearly the whole page

- `ButtonGroup` and `Field`: selectors with `:has()` in front of the element they style are written on that element. Everything looks the same.
