---
"@vegastack/ui": patch
"@vegastack/design-tokens": patch
---

🐛 An open fold now shows hover. The `state-layer` hover still skips an open menu, popover or select trigger. An inline disclosure that carries `data-disclosure` now keeps the layer while expanded. This covers `ChatGroup` ("Learned from this chat", "Remembered N things"), the chat plan, task-list and work-log folds, `MessageSteps`, `RecordAside` and record panel sections, `SectionToggle`, `AgentPanel`'s header, `ShareDialog`'s audience toggle, `RecentStrip`, `NavTree` folds, `RunTimeline`, `UploadPanel`, the tool-permission and permission-table chevrons, and the editor's toggle chevron. `disclosureTriggerClasses` is now `aria-expanded:bg-transparent` and goes with `data-disclosure`. A table row that holds an expanded disclosure is no longer painted selected.
