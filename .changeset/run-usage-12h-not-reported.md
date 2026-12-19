---
"@vegastack/ui": minor
---

🔧 `RunUsage` shows 12-hour cache writes on their own line (`cacheWrite12h`), beside the 5-minute and 1-hour
writes, and reads "Not reported" when the provider didn't report its cache writes
(`cacheWriteUnreported`), never 0 or "~". The table's cache-write column counts all three, and its total
stays blank while only some calls report their writes.
