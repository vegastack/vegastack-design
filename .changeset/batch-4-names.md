---
"@vegastack/ui": patch
---

🐛 **A name can never be a link.** A person or a record named like a Markdown link gave a live link to that address in `EmailMarkdown`, and in `MarkdownView`, a chat message and the `TextEdit` editor when its label was written unescaped. In an email a mention is now its stored name in plain words; everywhere, a link inside a link's label is only its words.
