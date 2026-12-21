---
"@vegastack/ui": minor
---

🔧 Charts take money: a column's or a spec's `format` may be `{ "kind": "currency", "currency": "INR" }`, any ISO 4217 code, shortened like `number` ("₹1.8M"), whole amounts without decimals. A code the browser doesn't know shows as itself ("ZZZ 1,234") and never breaks the chart. A CSV names the currency in its header. Values are in the currency's own units, not cents.
