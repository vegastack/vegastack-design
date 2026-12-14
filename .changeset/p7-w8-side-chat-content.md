---
"@vegastack/ui": minor
---

🔧 **SideChat** adds `SideChatMessage.content`: a message's cards and files (a request, question, Draft or Review card, a `FilePreview`), drawn by the app under its text and held to the panel's width; an agent reply can be `content` alone (`text: ""`). **AgentPromptLine**'s `onStart` is now optional: without it the line is the sentence alone, with no Start side chat, for a reader who can't write in the thread.
