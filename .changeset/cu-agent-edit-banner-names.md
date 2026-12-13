---
"@vegastack/ui": minor
---

⚠️ **AgentEditBanner** names the agent through `AgentName`: the agent's name opens its card and "for Manoj" opens Manoj's, in the banner and in each "+N more agents" row. `agent` (and `AgentEditBannerMoreAgent`'s `agent`) now also takes `id` and `status`: without `id` the name has no card, and `status: "inactive"` reads "Claude (Removed)". `labels.edited` and `labels.created` now receive the name as a node and return a node; a host that replaces them returns JSX, e.g. `edited: (agent) => <>{count} changes created by {agent}</>`. The accessible names (`viewChangesName`, `approveName`, `undoName`) and `refused` still take plain text.
