---
"@vegastack/ui": patch
---

🐛 **MessageParts shows the live line when the model thinks again after some of its reply**: with interleaved thinking a model can pause to think after writing text in the same response, and the turn showed nothing while it did. The live line now also shows while the turn is live, its last text part is done and no tool is running ("Thinking", or the app's status words); it still steps aside while text streams and is gone once the turn ends.
