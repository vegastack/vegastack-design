---
"@vegastack/ui": patch
---

🐛 **A modal makes inert only what is behind it.** A menu opened over a dialog or a drawer, but rendered beside it rather than in it, went inert as soon as its submenu opened, and under a mouse the submenu opened and closed many times a second. What opens after a modal is on top of it now, wherever the app renders it: a menu, a select, a popover, another dialog. A dialog kept mounted while closed no longer makes anything inert.
