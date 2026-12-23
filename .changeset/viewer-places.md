---
"@vegastack/ui": patch
---

🐛 A file link in `TextEdit` opens through the app's own `InlineChipProvider` `onOpen`, as the same link does in a rendered body, so it shows with the address and viewing copy the app has for it. `FileViewer`'s keys keep working after the last **Next** turns off. A single file uses the full width, and on a phone the file's name has room beside the buttons. An Office file with no viewing copy says **Basic preview** in its facts, so what that leaves out (charts, layout) doesn't look like a broken file.
