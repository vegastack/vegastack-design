---
"@vegastack/ui": patch
---

🐛 PlanCard's expired line reads "Plan expired · nobody answered, so nothing was done". A plan lapses when its chat's work ends or after 7 days, so the line no longer names one length of time. Override it with `words.expired`.
