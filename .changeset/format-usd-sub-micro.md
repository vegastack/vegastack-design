---
"@vegastack/ui": patch
---

🐛 `formatUsd` reads "$0.00" only for an exact zero: a positive amount under one micro-dollar (a storage cost a month for a small workspace) reads "<$0.0001", never "$0.00".
