---
"@vegastack/ui": minor
---

🔧 Floating split on a phone, the address sheet's country, a value's "Value required", tools after their menus, link tabs that keep what fits

- `ListToolbar` (`phonePrimary="float"`): a split primary (a `ButtonGroup`: label and arrow) floats as one 44px capsule with round outer ends and the separator, no padding of its own around it; the label has 16px on each side and the arrow is centred in a 44px square that stays put while its menu opens. A split's caller marks its icon-only arrow `data-split="arrow"` (`<Button size="icon" aria-label="More ways to add" data-split="arrow" />` as the menu trigger's `render`); every other button in the group, a worded menu button too, keeps 16px each side. A single button keeps its pill.
- `AddressInput`: State and Country share a row until the country's name would not show whole at half ("United States" in a phone's sheet); then each takes the row. `FieldCell`'s phone address sheet has 40px under its last field, or 16px over the home indicator where that is more.
- `FilterBuilder`: an empty value shows "Value required" only once the person leaves it (or the form is submitted), and never while a picker it opened (a calendar, a list) is up, unless the form is submitted; moving into the picker is not leaving it.
- `ListToolbarButton`: the focus the toolbar gives back to a tool on purpose (its menu or sheet closing, the filter row closing, the last chip's ×) no longer opens its tooltip; that hand-back is marked where it is made, for that one focus. Any other focus (a Tab, from the browser's bar too) and a hover still open it.
- `ScopeTabs`: a focused tab, "+n" or `+` hands its focus to the menu when a toolbar's views fold below `sm`, and the menu back to the current tab when they unfold. Links take `overflow="rest"` too: the pages that fit stay, the rest are real links in "+n"; in a `ListToolbar` link tabs keep what fits, and on a phone they are its one filled menu of links, with `overflow="rest"` given or not. In that phone menu checkbox and radio rows take the 16px icon of plain rows, so every label stands on one line.
