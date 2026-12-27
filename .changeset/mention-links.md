---
"@vegastack/ui": minor
---

🔧 Changed components

- **`text-edit-grammar`**: `mentionLinksIn` and `replaceMentionLinks` find the mention links a global search with `MENTION_LINK_SOURCE` finds, and read a text once: a long one of unclosed `[@` no longer holds a page up. **`record-brief`** uses them. `MENTION_LINK_SOURCE` stays for a match at one place.
