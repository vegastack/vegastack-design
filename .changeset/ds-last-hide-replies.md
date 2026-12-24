---
"@vegastack/ui": minor
---

🔧 **Folded replies can be hidden again.** The line a `CommentThread` with `foldReplies` opens from now reads "Hide replies" while they show, in the same place and under the same `data-slot="comment-replies-fold"`. The focus stays on it instead of moving to the first reply. It isn't there while a reply is edited, has the focus, is being written, waits for an answer or shows an error. New `repliesOpen` and `onRepliesOpenChange`: leave them out and the thread keeps its own state. A thread opened by a link to a reply folds too, and stays folded; an app whose link can be followed twice sets `repliesOpen` each time.
