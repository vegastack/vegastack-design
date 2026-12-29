---
"@vegastack/ui": minor
---

🔧 Floating split on a phone, the address sheet's country, a value's "Value required", tools after their menus, link tabs that keep what fits

- `ListToolbar` (`phonePrimary="float"`): a split primary (a `ButtonGroup`: label and arrow) floats as one 44px capsule with round outer ends and the separator, no padding of its own around it; the label has 16px on each side and the arrow (an icon-only menu trigger) is centred in a 44px square that stays put while its menu opens; a worded menu button keeps 16px each side. A single button keeps its pill.
- `AddressInput`: State and Country share a row until the country's name would not show whole at half ("United States" in a phone's sheet); then each takes the row. `FieldCell`'s phone address sheet has 40px under its last field, or 16px over the home indicator where that is more.
- `FilterBuilder`: an empty value shows "Value required" only once the person leaves it (or the form is submitted), and never while a picker it opened (a calendar, a list) is up, unless the form is submitted; moving into the picker is not leaving it.
- `ListToolbarButton`: the focus its panel or menu gives back as it closes no longer opens its tooltip; a hover or a Tab onto it still does, an open filter row's Filter included.
- `ScopeTabs`: a focused tab, "+n" or `+` hands its focus to the menu when a toolbar's views fold below `sm`, and the menu back to the current tab when they unfold. Links take `overflow="rest"` too: the pages that fit stay, the rest are real links in "+n"; in a `ListToolbar` link tabs keep what fits, and on a phone they are its one filled menu of links, with `overflow="rest"` given or not.
