---
"@vegastack/ui": minor
---

🔧 Comments: a comment can take no reactions (`reactable: false`) and fold its words (`fold`)

- `CommentData.reactable: false` hands that one comment no reaction toggle: no React action, no add button, and its pills can't be pressed. The rest of the thread keeps `onReactionToggle`. A record's entry that leads its replies uses it. Left unset, nothing changes.
- `CommentData.fold` folds long words at three lines, with **Show more** (**Show less** once open), as an Activity row's do. It covers the Markdown body and a host's `content`. `fold: false` shows an Activity row's words whole. Left unset, nothing changes.
