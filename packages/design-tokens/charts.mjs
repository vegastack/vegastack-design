// The chart colours for the Flutter app (web app workspace-analytics plan §20.3: "the design system
// documents the shared measurements both renderers read (generated tokens for Flutter)"). The
// `chart-scene` lib names every colour it draws as a token (`var(--chart-1)`, `var(--border)` …);
// the phone's port of that scene looks each name up in `dist/charts.dart`, so a chart on the phone
// draws exactly the web's values in both themes. The mobile repo pulls it with
// scripts/pull-design-corners.sh, like `corners.dart` and `accents.dart`.
import { toHex } from "./accents.mjs";

/**
 * Every token a chart, its legend, tooltip, stat cards, basis badge and card frame draws with, in
 * output order. Adding a colour to `chart-scene`, `chart-tones`, `chart-view`, `chart-card`,
 * `kpi-card` or `basis-badge` means adding its token here.
 */
export const CHART_TOKEN_KEYS = [
  // Categorical hues; series take the calm order 1, 2, 7, 3, 8, 4 (`chart-tones`).
  ...Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`),
  "chart-single",
  "chart-muted",
  "chart-unknown",
  ...Array.from({ length: 7 }, (_, i) => `chart-seq-${i + 1}`),
  ...Array.from({ length: 7 }, (_, i) => `chart-div-${i + 1}`),
  // The scene's ink, grid, well and card; the tooltip's surface (the page's background).
  "background",
  "foreground",
  "muted-foreground",
  "border",
  "card",
  "muted",
  // The plot's keyboard focus tint (FOC-13).
  "state-focus",
  // Meanings (`SPEC_TONE_COLORS`) and a change's ink.
  "success",
  "warning",
  "destructive",
  "info",
  "success-text",
  "warning-text",
  "destructive-text",
  // The basis badge's tag hues.
  ...["blue", "green", "purple", "yellow", "orange"].flatMap((hue) => [
    `tag-${hue}-subtle`,
    `tag-${hue}-text`,
  ]),
];

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** `dist/charts.dart`: `DesignChartColors.light` and `.dark`, and `byToken` for the scene's names. */
export function chartsDart(model, version) {
  const argb = (text) => {
    const hex = toHex(text).slice(1);
    const alpha = hex.length === 8 ? hex.slice(6) : "ff";
    return `Color(0x${(alpha + hex.slice(0, 6)).toUpperCase()})`;
  };
  for (const theme of ["light", "dark"])
    for (const key of CHART_TOKEN_KEYS)
      if (typeof model[theme][key] !== "string")
        throw new Error(`charts.dart: no ${theme} token "${key}"`);
  const fields = CHART_TOKEN_KEYS.map(camel);
  const palette = (theme) =>
    `DesignChartColors._(\n${CHART_TOKEN_KEYS.map((key) => `    ${camel(key)}: ${argb(model[theme][key])},`).join("\n")}\n  )`;
  return (
    `// GENERATED from @vegastack/design-tokens ${version} (chart tokens) — do not edit.\n` +
    `// Pull a release with scripts/pull-design-corners.sh; change a value in the design system.\n\n` +
    `import 'dart:ui' show Color;\n\n` +
    `/// The colours a chart draws with, in one brightness, as the web's \`chart-scene\` names them.\n` +
    `final class DesignChartColors {\n` +
    `  const DesignChartColors._({\n${fields.map((f) => `    required this.${f},`).join("\n")}\n  });\n\n` +
    `${fields.map((f) => `  final Color ${f};`).join("\n")}\n\n` +
    `  static const DesignChartColors light = ${palette("light")};\n\n` +
    `  static const DesignChartColors dark = ${palette("dark")};\n\n` +
    `  /// A token by its CSS name (\`chart-1\`, \`border\`), as the scene writes \`var(--…)\`; null for\n` +
    `  /// a name this table doesn't hold.\n` +
    `  Color? byToken(String name) => switch (name) {\n` +
    `${CHART_TOKEN_KEYS.map((key) => `    '${key}' => ${camel(key)},`).join("\n")}\n` +
    `    _ => null,\n  };\n}\n`
  );
}
