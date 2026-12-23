---
"@vegastack/ui": patch
---

🐛 **A link inside another link's label is only its words.** A person or a record named like a Markdown link gave a live link to that address in `EmailMarkdown`, and in `MarkdownView`, a chat message and the `TextEdit` editor when its label was written unescaped. In an email a mention is now its stored name, letter for letter. That is all this covers: a name written straight into Markdown, outside a label, is still Markdown, so write names with `mentionMarkdown` or `escapeMentionLabel`.

A restricted mention showed its stored name when its label had an unescaped bracket (`MarkdownView`, the editor), when it stood inside another link (the editor, which saved the name as words), and in plain text (`mentionParts`, `mentionLabels`, `typedFirstLine`, `mapMentionLinks`) when its label had no `@` or a bare bracket. It now reads "Restricted item" in all of them.
