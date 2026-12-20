// @vegastack accent@0.178.0 sha256-euB0guuQ0E8pqsbvJOECWpnkZfL56JxE0AwsZjVA46c=

/* ---
`accent` is now `accent-scope` (DS-2.30). This module re-exports it rather than keeping a copy: the
accent on screen, its scope stack and its subscribers must be one store, or an old `setAccent`
caller would override a mounted new `AccentScope` and a listener on one copy would miss the other's
changes. No client boundary of its own: what it re-exports carries accent-scope's. Removed in R2
(DS-3.11).
--- */

/**
 * @deprecated Import these from `accent-scope`; `vegastack-design rename --map r1` moves the
 * imports. Removed in R2 (DS-3.11).
 */
export {
  AccentScope,
  restoreAccent,
  setAccent,
  useAccent,
  type AccentScopeProps,
} from "@/components/ui/accent-scope";
