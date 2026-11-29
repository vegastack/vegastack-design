---
"@vegastack/ui": patch
---

🐛 `ChatWorkLog` and `ChatMessageParts` recognise a Subagent call by `vegastack__start_subagent` and the agents a turn waits on by `vegastack__hand_off`, the app's renamed tools (tool naming convention, D1), instead of `subagent` and `delegate`.
