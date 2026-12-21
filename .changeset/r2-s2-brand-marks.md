---
"@vegastack/ui": minor
"@vegastack/design-tokens": minor
---

🔧 Each official mark in `BrandLogo`, `Logo` and `ConnectionIcon` (GitHub, Slack, Google, Microsoft, OpenAI, OpenRouter) is a module of its own that loads where it is drawn, so a page carries only the marks it shows. Google Meet, Microsoft Teams, OneDrive, Zoom and Perplexity join as brands named by their own site icon, and `ConnectionIcon` takes `google_meet`, `microsoft_teams`, `onedrive`, `zoom`, `claude`, `claude_code`, `chatgpt`, `cursor`, `gemini` and `perplexity`. The phone pull carries the same marks as `assets/brands` with `brand_marks.g.dart`. `brandSource` returns `hasMark` in place of `mark`; a page's Content Security Policy must allow `img-src data:`.
