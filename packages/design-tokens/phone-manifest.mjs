// DS-2.16: the phone's artifact manifest. Writes `dist/phone-manifest.json`, which lists every
// file the Flutter app pulls from one release (`scripts/pull-design-system.sh` in the mobile repo):
// where it sits in its package, which package and version it comes from, and where it lands in
// the app. Only artifacts this build actually produced are listed, so a pinned release never
// names an artifact ahead of it. Files that live outside this package's build (the chart
// contract, the agent face spec, the retired names) are copied into `dist/phone/` so the release
// pins them too.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

const TOKENS = "@vegastack/design-tokens";
const DESIGN = "@vegastack/design";

// Build name → app file. Today's seven keep their names; DS-2's families join as they build.
const DART = [
  "type",
  "surfaces",
  "stages",
  "motion",
  "accents",
  "charts",
  "corners",
  "colors",
  "space",
  "shadows",
  "behaviour",
  "files",
  "hero",
  "glass",
  "haptics",
];

// Copied from elsewhere in the repo into dist/phone/ (source in the repo → dist path → app path).
const COPIED = [
  [
    "../../apps/docs/public/schemas/chart-spec.v1.json",
    "phone/chart-spec.v1.json",
    "test/fixtures/chart/chart-spec.v1.json",
  ],
  [
    "../../apps/docs/public/schemas/chart-payload.v1.json",
    "phone/chart-payload.v1.json",
    "test/fixtures/chart/chart-payload.v1.json",
  ],
  [
    "../../apps/docs/public/schemas/chart-fixtures.v1.json",
    "phone/chart-fixtures.v1.json",
    "test/fixtures/chart/chart-fixtures.v1.json",
  ],
  [
    "../../apps/docs/public/agent-face-spec.json",
    "phone/agent-face-spec.json",
    "assets/agent_face_spec.json",
  ],
  [
    "../../tooling/retired-names.json",
    "phone/retired-names.json",
    "scripts/retired_names.json",
  ],
];

// How the app takes each copied file: the retired names merge into its own list, the face spec
// passes the preset-order check first, the chart contract regenerates its Dart validator.
const KIND = {
  "scripts/retired_names.json": "retired-names",
  "assets/agent_face_spec.json": "face-spec",
  "test/fixtures/chart/chart-spec.v1.json": "chart-spec",
  "test/fixtures/chart/chart-payload.v1.json": "chart-spec",
  "test/fixtures/chart/chart-fixtures.v1.json": "chart-spec",
};

/**
 * @param {string} version this package's version
 */
export function writePhoneManifest(version) {
  const designVersion = JSON.parse(
    readFileSync("../design/package.json", "utf8"),
  ).version;
  const artifacts = [];
  const add = (kind, source, dest, pkg = TOKENS, pkgVersion = version) =>
    artifacts.push({ kind, package: pkg, version: pkgVersion, source, dest });

  for (const name of DART)
    if (existsSync(`dist/${name}.dart`))
      add("dart", `dist/${name}.dart`, `lib/theme/design_${name}.dart`);
  // DS-2.19 and DS-2.21: the phone contract and the file-kind table, generated into dist.
  if (existsSync("dist/contract.g.dart"))
    add("dart", "dist/contract.g.dart", "lib/ds/contract.g.dart");
  if (existsSync("dist/file_kinds.g.dart"))
    add("dart", "dist/file_kinds.g.dart", "lib/ds/file_kinds.g.dart");
  // DS-2.23: the illustration set with the sketch displacement baked into the paths.
  if (existsSync("dist/illustrations"))
    add("dir", "dist/illustrations", "assets/illustrations");
  if (existsSync("dist/illustrations.g.dart"))
    add("dart", "dist/illustrations.g.dart", "lib/ds/illustrations.g.dart");
  // The page covers and their catalogue (tooling/gen-covers.mjs).
  if (existsSync("dist/covers")) add("dir", "dist/covers", "assets/covers");
  if (existsSync("dist/covers.g.dart"))
    add("dart", "dist/covers.g.dart", "lib/ds/covers.g.dart");
  // P71: the bundled brand marks and the list of them.
  if (existsSync("dist/brands")) add("dir", "dist/brands", "assets/brands");
  if (existsSync("dist/brand_marks.g.dart"))
    add("dart", "dist/brand_marks.g.dart", "lib/ds/brand_marks.g.dart");

  mkdirSync("dist/phone", { recursive: true });
  for (const [from, to, dest] of COPIED) {
    if (!existsSync(from)) continue;
    cpSync(from, `dist/${to}`);
    add(KIND[dest] ?? "json", `dist/${to}`, dest);
  }
  // DS-5.9: the phone skill ships in @vegastack/design (independently versioned).
  if (existsSync("../design/skills/vegastack-phone/SKILL.md"))
    add(
      "dir",
      "skills/vegastack-phone",
      ".claude/skills/vegastack-phone",
      DESIGN,
      designVersion,
    );

  writeFileSync(
    "dist/phone-manifest.json",
    JSON.stringify({ schema: 1, release: version, artifacts }, null, 2) + "\n",
  );
  return artifacts.length;
}
