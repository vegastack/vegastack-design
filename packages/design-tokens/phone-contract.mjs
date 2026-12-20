// DS-2.19 (decision 77): the phone contract. Writes `dist/contract.g.dart` from
// `packages/ui/component-contracts.json`: every part whose `phone` names a widget, with the web
// item, the widget names and the part's variants, sizes and its three state groups (behaviour,
// accessibility, visual) and its built-in English strings (`copy`), and the parts whose twin is
// still planned. The phone pulls it to `lib/ds/contract.g.dart` (phone-manifest.mjs), and its
// `scripts/check-ds-boundary.sh` fails when a named widget is missing from `lib/ds`.
import { readFileSync, writeFileSync } from "node:fs";

const dims = (block) =>
  block?.status === "observed"
    ? Object.fromEntries(
        (block.dimensions ?? [])
          // A dimension named without values (`["tone"]`) has nothing to list.
          .filter((d) => typeof d === "object" && Array.isArray(d.values))
          .map((d) => [d.name, d.values]),
      )
    : {};
const str = (s) =>
  `'${String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\$/g, "\\$")}'`;
const list = (values) => `[${values.map(str).join(", ")}]`;
const map = (m) =>
  Object.keys(m).length
    ? `{${Object.entries(m)
        .map(([k, v]) => `${str(k)}: ${list(v)}`)
        .join(", ")}}`
    : "{}";

const strMap = (m) =>
  Object.keys(m).length
    ? `{${Object.entries(m)
        .map(([k, v]) => `${str(k)}: ${str(v)}`)
        .join(", ")}}`
    : "{}";

/**
 * @param {string} version this package's version
 */
export function writePhoneContract(version) {
  const { components } = JSON.parse(
    readFileSync("../ui/component-contracts.json", "utf8"),
  );
  const twins = components.filter(
    (c) => c.phone !== "n/a" && c.phone !== "planned",
  );
  const planned = components
    .filter((c) => c.phone === "planned")
    .map((c) => c.name);
  const parts = twins.map((c) => {
    const widgets = Array.isArray(c.phone) ? c.phone : [c.phone];
    return (
      `  DsPart(\n    item: ${str(c.name)},\n    widgets: ${list(widgets)},\n` +
      `    variants: ${map(dims(c.variants))},\n    sizes: ${map(dims(c.sizes))},\n` +
      `    states: ${list(c.states?.behavior?.values ?? [])},\n` +
      `    accessibilityStates: ${list(c.states?.accessibility?.values ?? [])},\n` +
      `    visualStates: ${list(c.states?.visual?.values ?? [])},\n` +
      `    copy: ${strMap(c.copy ?? {})},\n  ),`
    );
  });
  writeFileSync(
    "dist/contract.g.dart",
    `// GENERATED from @vegastack/design-tokens ${version} (DS-2.19, decision 77) — do not edit.\n` +
      `// Pull a release with scripts/pull-design-system.sh; change a part's phone twin in the\n` +
      `// design system's packages/ui/component-contracts.json.\n\n` +
      `/// A design-system part with a phone twin in lib/ds. Variants, sizes and states are the web\n` +
      `/// part's, for parity; the phone's own values follow the design file.\n` +
      `class DsPart {\n  const DsPart({\n    required this.item,\n    required this.widgets,\n` +
      `    this.variants = const {},\n    this.sizes = const {},\n    this.states = const [],\n` +
      `    this.accessibilityStates = const [],\n    this.visualStates = const [],\n    this.copy = const {},\n  });\n\n` +
      `  /// The registry item.\n  final String item;\n\n  /// The lib/ds widgets that draw it.\n  final List<String> widgets;\n` +
      `  final Map<String, List<String>> variants;\n  final Map<String, List<String>> sizes;\n\n` +
      `  /// Behaviour states (loading, disabled, error…).\n  final List<String> states;\n\n` +
      `  /// Accessibility states (focus-visible, busy, labeled…).\n  final List<String> accessibilityStates;\n\n` +
      `  /// Visual states (hover, pressed, dark…).\n  final List<String> visualStates;\n\n` +
      `  /// The part's built-in English strings, key → default (the web part's own words): the twin\n` +
      `  /// shows the same words, and the phone's parity check compares them.\n  final Map<String, String> copy;\n}\n\n` +
      `/// Every part with a built phone twin.\nconst dsParts = <DsPart>[\n${parts.join("\n")}\n];\n\n` +
      `/// Parts whose phone twin the contract names but the phone hasn't built yet.\n` +
      `const dsPlanned = <String>${list(planned)};\n`,
  );
  return twins.length;
}
