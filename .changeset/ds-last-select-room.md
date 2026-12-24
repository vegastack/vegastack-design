---
"@vegastack/ui": minor
---

🐛 **A select low on the screen opens where its list fits.** Near the bottom, as in a phone's bottom sheet, `Select` squeezed its list into the strip under the field (about 100px) with the whole screen free above. It now lies over the field only where five rows, or all of a shorter list, fit; otherwise it opens beside the field, on the side with room, by mouse and by keyboard. With room below nothing changes, and there is nothing to change in an app.
