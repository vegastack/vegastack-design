---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🐛 Fixed

- **useStickToBottom, ComposerDock**: a card that asks something stays under the pointer while an answer arrives, so a press on "Allow once" lands. Once the pointer has left the card, the thread goes back to its newest line. `RequestCard`, `ThreadRequestCard` and `QuestionCard` do this by themselves; any other card that asks sets `data-keeps-place`.
