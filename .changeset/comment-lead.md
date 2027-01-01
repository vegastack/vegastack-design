---
"@vegastack/ui": minor
---

🔧 Comments: a line over a comment's words (`lead`)

- `CommentData.lead` stands 2px over the words and is never folded: what the comment is, such as a logged entry's kind line (`ActivityTypeLine`) over its notes. The words stay the Markdown `body`, so `fold` still folds them under it. It isn't shown while the comment is edited or once it is deleted. Left unset, nothing changes.
