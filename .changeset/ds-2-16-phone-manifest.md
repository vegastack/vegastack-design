---
"@vegastack/design-tokens": minor
---

📦 `@vegastack/design-tokens` ships `dist/phone-manifest.json`: every artifact the Flutter app pulls from one release (the Dart token files, the chart contract, the agent face spec, the retired names, and the phone contract, illustrations and phone skill as they arrive), each with its package, version and destination. The mobile app's one pull script reads it, so a pinned release never expects an artifact it doesn't carry. The generated Dart headers now name `scripts/pull-design-system.sh`.
