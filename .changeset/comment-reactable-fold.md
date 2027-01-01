---
"@vegastack/ui": minor
---

🔧 Comments: a comment can take no reactions (`reactable: false`) and fold its words (`fold`)

- `CommentData.reactable: false` hands that one comment no reaction toggle: no React action and no add button; any pills it has only show who reacted. The rest of the thread keeps `onReactionToggle`. A record's entry that leads its replies uses it. Left unset, nothing changes.
- `CommentData.fold` folds long words at three lines, with **Show more** (**Show less** once open), as an Activity row's do. It covers the Markdown body; a host's `content` is never folded. `fold: false` shows an Activity row's words whole. Left unset, nothing changes.
