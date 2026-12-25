---
"@vegastack/ui": patch
---

🔧 Changed components

- `Composer` and `CommentComposer`, `size="sm"`: at rest the words stand in the middle of the box, level with Send, and, with no + before them, don't move sideways when it opens. They stood 2px too low and 6px too far in. The resting box is 42px high instead of 46px.
