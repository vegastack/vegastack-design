---
"@vegastack/ui": patch
---

🐛 **The first press in a `TextEdit` counts like any other.** The editor replaced the text while the mouse button was still down, so the browser sent no click: an open popover stayed open, and what the first drag selected was lost. The text now stays until the press is over. The click is heard outside, and the selection carries over into the editor. <kbd>⌘ A</kbd> pressed before the editor is in holds too, wherever the text begins and ends: what you type replaces it instead of standing beside it.
