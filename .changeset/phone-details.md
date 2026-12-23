---
"@vegastack/design-tokens": minor
"@vegastack/ui": minor
"@vegastack/design": patch
---

🐛 **A large field keeps its size on a phone.** Under a finger every text field was set to 16px, which stops iOS from zooming in, but also shrank a 30px title as soon as it was typed. 16px is now only the least size: a field in a smaller step (`text-sm`, `text-chat`) is 16px, larger ones stay as they are, in inputs, text areas and editable text, at larger text settings too. The app changes nothing. A size written as a number (`text-[13px]`) is not raised, so use the steps.

**The phone's tab bar has no box.** `ShellBottomBar` drops its fill and its line, which showed as a flat grey band in dark. The tabs stand on one soft layer that starts 32px above them, blurs the page and fades in to its colour, and the current tab's pill holds its icon and its name. The app can delete its own fade above the bar (`[data-slot="shell-bottombar"]::before`). An app that styles the bar's `border-t` or `surface-chrome` finds them gone; the layer is the new `tabbar-veil` utility.

**The icon and emoji pickers no longer scroll sideways** on a phone: categories, colours and quick picks take a second row when they don't fit.
