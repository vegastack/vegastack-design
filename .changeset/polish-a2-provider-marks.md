---
"@vegastack/ui": minor
"@vegastack/design": patch
---

🔧 **Provider logos, the way integrations pages show them** (ICO-11). `BrandLogo` draws a provider's official mark from its own brand kit, unaltered and in its own colours, the kit's light or dark file by theme — GitHub, Slack, Microsoft (for a Microsoft account), OpenAI and OpenRouter — and, where a provider's terms need consent we don't have or state no clause permitting an app's use (Google and its products, Outlook, Anthropic, Claude, ChatGPT, Codex, Copilot, Cursor, MCP), its own site icon through the host's favicon route, then its first letter. New brands: `github`, `microsoft`, `outlook`, `google-calendar`, `google-contacts`, `google-docs`, `google-drive`, `google-sheets`, `google-slides`. New `iconUrl` prop and `brandIconUrl`; the site-icon check is a client leaf, `brand-logo-client`. `ConnectionIcon` draws a built-in connection as its provider's `BrandLogo` (now `google_docs`, `google_sheets`, `google_slides`, `microsoft`, `outlook_mail`, `outlook_calendar` too) and is server-safe; `iconUrl` is given the site and the product's page. ⚠️ The Simple Icons monochrome glyphs are gone: Anthropic, Claude, Claude Code, Google, Gmail, Gemini, Copilot and MCP show their site icon instead, so a host without the `/api/favicon` route passes `iconUrl`. Every mark's source and licence clause is in the code and in Brand Logo › Provenance.

- `BrandLogo` and `ConnectionIcon` gain an `xs` 12px badge size. A mark that would draw below its kit's
  minimum (Slack's 16px) shows the provider's site icon instead; Thread Row's Slack origin badge
  uses `xs`.
