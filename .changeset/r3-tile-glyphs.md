---
"@vegastack/ui": patch
---

🔧 **A tile's glyph keeps its size and colour wherever the tile stands.** A button, a menu row or an `ItemMedia` around an `IconTile`, `FileTile`, `PlaceIcon` or `PersonAvatar` resized the glyph and greyed it. Chinese, Japanese and Korean initials stay on one line.

`ChoiceCard`'s check stays round inside a `Field`; a link in a `PropertyValue` lines up with the text above it; `VersionList` keeps "Named only" at the end when its heading is hidden.
