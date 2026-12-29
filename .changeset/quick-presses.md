---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🔧 Menus, dropdowns and table cells open sooner: a press no longer makes the browser restyle nearly the whole page

- Selectors with `:has()` in front of the element they style are written another way in `ButtonGroup`, `Field`, `SettingsRow`, `DataList`, `Drawer`, `AlertDialog`, `ShareDialog`, `MultiValueField`, `OptionListEditor`, `AgentStateRing`, `Shell`, `WorkLog`, `InputGroup`, `Empty`, `SortableList`, `RadioGroup`, the media player and the `title-hint` utility. Everything looks the same.
