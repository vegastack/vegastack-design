---
"@vegastack/ui": minor
---

🔧 QuestionCard: one press answers and brings the next question; ThreadLine compact is one row

- QuestionCard: a press on an answer answers, the others fade, and the next question comes or the answers go. Next and the dashes are gone; own words, several answers and a question gone back to are confirmed with Next or Send in Skip's place. Skip leaves out its own question only. "Something else" is a field at the foot.
- Answered, the card shrinks to the answers. `QuestionItem.header` is the short lead before each ("Based on").
- The arrows move between answers and no longer pick one.
- ThreadLine `variant="compact"` is one row on the surface tone whose words change in place, with `selected` (open beside the chat) and `unread`.
