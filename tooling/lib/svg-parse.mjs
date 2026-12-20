// The one SVG reader for the illustration set (R1 Codex tooling #10): illustration-lint checks what
// it reads and gen-illustrations draws what it reads, so a drawing the lint passes is a drawing the
// generator sees, shape for shape.

/** The shape elements an illustration draws with. */
export const SVG_SHAPES = new Set([
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
]);

/** A small, strict SVG reader: elements, attributes and stray text. No entities, no CDATA. */
export function parseSvg(src) {
  const root = { name: "#root", attrs: {}, children: [], parent: null };
  let cur = root;
  const text = [];
  const re =
    /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*"[^"]*")*)\s*(\/?)>|([^<]+)|(<)/g;
  for (const m of src.matchAll(re)) {
    if (m[0].startsWith("<!--") || m[0].startsWith("<?")) continue;
    if (m[0].startsWith("<![CDATA[")) {
      text.push("CDATA");
      continue;
    }
    if (m[6]) throw new Error("malformed markup near a '<'");
    if (m[5] !== undefined) {
      if (m[5].trim()) text.push(m[5].trim().slice(0, 40));
      continue;
    }
    const [, close, name, rawAttrs, selfClose] = m;
    if (close) {
      if (cur.name !== name) throw new Error(`</${name}> closes <${cur.name}>`);
      cur = cur.parent;
      continue;
    }
    const attrs = {};
    for (const a of rawAttrs.matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g))
      attrs[a[1]] = a[2];
    const el = { name, attrs, children: [], parent: cur };
    cur.children.push(el);
    if (!selfClose) cur = el;
  }
  if (cur !== root) throw new Error(`<${cur.name}> is never closed`);
  return { root, text };
}

export function* walkSvg(el) {
  for (const c of el.children) {
    yield c;
    yield* walkSvg(c);
  }
}

/**
 * An illustration's tone and its two layers' shapes ({ name, attrs }), in document order, nested
 * groups inside a layer included.
 */
export function svgLayers(src) {
  const { root } = parseSvg(src);
  const svg = root.children.find((c) => c.name === "svg");
  if (!svg) throw new Error("no root <svg>");
  const layers = {};
  for (const el of walkSvg(svg)) {
    const layer = el.name === "g" ? el.attrs["data-layer"] : undefined;
    if (layer !== "ink" && layer !== "accent") continue;
    if (layers[layer]) throw new Error(`two ${layer} layers`);
    layers[layer] = [...walkSvg(el)]
      .filter((s) => SVG_SHAPES.has(s.name))
      .map((s) => ({ name: s.name, attrs: { ...s.attrs } }));
  }
  return {
    tone: svg.attrs["data-tone"],
    ink: layers.ink,
    accent: layers.accent,
  };
}
