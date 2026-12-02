---
"@vegastack/ui": patch
---

🔧 Chart Spec imports Chart Check as `./chart-check.ts`, with its extension, so a consuming app that loads chart-spec unbundled (an agent engine on Node's type stripping) resolves it instead of failing with ENOENT. A consumer that typechecks a copied `lib` file needs `allowImportingTsExtensions` (allowed with `noEmit`). `verify-registry-deps` now rejects a registry `lib` file's relative import that leaves out the extension.
