---
"@vegastack/ui": minor
---

🧩 `setMentionKindNouns` registers the host's nouns for its own mention kinds, so a restricted or
deleted mention labelled without a resolver (the editor schema's parse boundary, anchor text,
plain text, a Markdown copy) reads "Restricted task" rather than "Restricted item".
