// The product face, loaded into the test page. A test that measures text (what fits on a line)
// measures Geist, not whatever sans the host falls back to: a Linux runner's fallback is wider
// than macOS's, so a fit measured in a fallback passes on one machine and fails on another.
import geistVariable from "../../../apps/docs/node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2?url";

/** Loads Geist (all weights) into `document.fonts`; call it in `beforeAll`. */
export async function loadGeist(): Promise<void> {
  const face = new FontFace("Geist", `url(${geistVariable})`, {
    weight: "100 900",
  });
  document.fonts.add(await face.load());
}
