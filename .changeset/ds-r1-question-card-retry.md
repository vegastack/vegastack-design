---
"@vegastack/ui": patch
---

🐛 **QuestionCard** (thread): every newly reported `error`, and a send that throws or rejects, hands the card back with the answers kept and the error shown, so the person can send again or skip. A retry while an earlier error still stands no longer stays locked when the host reports its new failure.
