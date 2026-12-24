# Registry integrity: what the three steps prove

The commands are in the skill's step 5. This is what each guarantees, and how to configure it.

## Pre-write

`verify --save` checks the Sigstore signature with `cosign` and the item's canonical hash, then writes
the verified JSON. The signature is the trust boundary: it needs the deployed signed manifest and the
exact pinned GitHub OIDC release identity, not any valid signature.

`--hash-only` skips `cosign`, for local development or before the signed manifest is deployed. It shows
the item is internally consistent, and does **not** prove provenance.

Without `--save` the command makes a private temporary directory and prints the path for step 3.

## Copy-in

shadcn strips the leading comments from each file, including the provenance header
(`// @vegastack <name>@<ver> sha256-…`). A copy without its header is normal, not a finding.

## Post-write

Offline. It recomputes the saved item's hash against the digest you kept in the shell, which catches a
swapped item file, then compares every file on disk with the item. `--target-dir` is the project root.

It accepts only shadcn's removal of the leading comments, on the file types shadcn transforms. After
that:

- every non-import line matches byte for byte;
- an `import` or `export … from` line may differ only in its module specifier, and only by the alias
  rewrite that `components.json` declares (resolved with the standard `paths`).

An added or removed line, a changed line, an import pointed elsewhere, changed bindings or a missing file
exits 1 with a diff. It doesn't evaluate build-tool alias plugins, package import maps or extended config
files, so a project that relies on those can see a mismatch.

## Configuration

`vegastack-design verify --help` lists every flag and variable: `VEGASTACK_REGISTRY`,
`VEGASTACK_TRUSTED_REGISTRY_ORIGIN` (default `https://design.vegastack.com`), the `CF_ACCESS_*` headers
and `VEGASTACK_SIGNER_*`. Requests with credentials go only to the trusted HTTPS origin, and redirects
are refused. Set a registry origin or signer in the operator's process or CI configuration, never in a
dotenv file in the checkout.

## Update status

`check-updates` compares by hash, so a component stays `✓ up to date` when only the registry's version
moved. `≈ drift` means the file differs from the registry's item: a newer release or a local edit.
