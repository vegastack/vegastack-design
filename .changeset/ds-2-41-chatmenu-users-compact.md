---
"@vegastack/ui": patch
---

🧩 **ModelEffortMenu**, **ComposerAddButton**, **ThreadRequestCard** (and the deprecated **ChatComposerAddButton**, **ChatRequestCard**, **ChatPlanCard**) open a compact `DropdownMenu` instead of `ChatMenu` (DS-2.29, DS-2.41): models and effort are radio rows with the ✓ in `check`, number keys still pick a row, and every answer, gate and disabled state stays as it was. `ChatMenu` stays exported, deprecated, until R2.
