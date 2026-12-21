---
"@vegastack/ui": patch
---

🐛 `TextEdit` never takes focus back from what you moved on to. Its editor loads after the page, and when it came in it took focus even if you had already left the text for a button or another field, so the next key (Escape on a side thread's ✕, say) went to the wrong place.
