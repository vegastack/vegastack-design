---
"@vegastack/ui": patch
"@vegastack/design": patch
---

🐛 Fixed

- **Composer**: with `queues`, the next message can be sent while the one before it is still on its way, not only once the agent works. Enter did nothing until then. If both are refused, both are back in the box in the order they were written.
