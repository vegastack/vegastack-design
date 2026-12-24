---
"@vegastack/ui": minor
---

🔧 `CommentComposer` is the chat's `Composer` without a model: one line at rest, then + for files, your controls and Send. It adds `files` with `onRemoveFile` and `onRetryFile` (the chat's own cards), `size="sm"`, `lead`, `hint` and `onCancel`. The box clears as it posts, and the words come back if the post fails. A thread's reply takes the same `files`.
