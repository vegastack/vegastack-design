---
"@vegastack/ui": patch
---

🔧 [ChatComposer](/docs/components/chat-composer) at phone width keeps the agent's face and name whole:
the model menu shows only its ▾ there (its accessible name still says the model), one tap from the
choice. `ModelEffortMenu`'s model name gains `data-slot="model-effort-menu-model"`.
