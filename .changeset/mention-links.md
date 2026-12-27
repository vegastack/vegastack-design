---
"@vegastack/ui": minor
---

🔧 **Mentions: the links of a text are found by reading it once.** `mentionLinksIn` and `replaceMentionLinks`
from `@/lib/text-edit-grammar` find what a global search with `MENTION_LINK_SOURCE` finds, and a long text of
unclosed `[@` no longer holds a page up, nor does a
long run of backticks in `mentionLabels` and `mentionParts`. `MENTION_LINK_SOURCE` stays for a match at one place.
