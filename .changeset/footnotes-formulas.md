---
"@vegastack/ui": minor
---

🐛 **Footnotes and formulas stay as written in VegaStack Markdown** — `[^1]` with its line `[^1]: Source`, `$x_1$`,
`$$…$$`, `\(…\)` and `\[…\]` on its own lines are words in `TextEdit` and `MarkdownView` alike, and are stored
unescaped; before, a note became a wrong link and a formula lost its underscores to italics. `keptAt` is the rule.
