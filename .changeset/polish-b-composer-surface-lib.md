---
"@vegastack/ui": patch
---

🔧 **`comments` no longer depends on `chat-composer`.** The composer card's surface (`composerSurfaceVariants`) is its own registry lib, `composer-surface` (`@/lib/composer-surface`), so `shadcn add comments` brings the surface, not the whole ChatComposer. `chat-composer` no longer re-exports it: import it from `@/lib/composer-surface`.
