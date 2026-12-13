---
"@vegastack/ui": minor
---

⚠️ **AgentEditBanner** names the agent through `AgentName`: the agent's name opens its card and "for Manoj" opens Manoj's, in the banner and in each "+N more agents" row. `agent` (and `AgentEditBannerMoreAgent`'s `agent`) now also takes `id` and `status`: without `id` the name has no card, and `status: "inactive"` reads "Claude (Removed)". `labels.edited` and `labels.created` are renamed `labels.editedBy` and `labels.createdBy`, and they receive the name as a node and return a node: rename the key and return JSX, e.g. `editedBy: (agent) => <>Changed by {agent}</>`. The keys were renamed so an old string override (`` edited: (agent) => `Edited by ${agent}` ``) fails to compile rather than render "[object Object]". The accessible names (`viewChangesName`, `approveName`, `undoName`) and `refused` still take plain text.
