---
"@vegastack/design": minor
---

🛠 `vegastack-design check-updates` says what a pull deletes and installs when a release removes an item, drops a file from one, or moves a file to another item. Each installed copy is resolved against the whole registry index, using the item it came from as recorded in `components.owned.json` (the `owned-files --json` output a pull saves) or its provenance header. Every item row now has `files` (its installed copies), `obsolete` (copies no item ships any more) and `moved` (`{ file, to }`: copies another item ships now), and `--json` lists every obsolete path and every move (`{ file, from, to }`) at the top level. An item the registry no longer has is `removed` (it was `missing`), with the copies to delete as its `files`. Obsolete and moved copies count as actionable, so `--fail-on-update` fails until they are pulled. `owned-files` reads the same record, lists a moved copy under its new item, and reports `obsolete` and `moved`. [docs](/docs/install)
