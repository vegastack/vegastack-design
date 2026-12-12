---
---

🛠 PR CI runs as four parallel jobs (static, browser tests, docs build, registry consume) behind the one required `PR quality` check. The docs `next build` now runs on pull requests that change the docs or what they render, the consume proof only when the registry's shape, the CLI or the public packages change, and the checkers' self-tests only when tooling changes (the nightly full suite runs all of them).
