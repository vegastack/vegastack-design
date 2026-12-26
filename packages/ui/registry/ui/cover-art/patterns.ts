// @vegastack cover@0.205.10 sha256-FS9Y9OY85O7xzbHrcE8A9M0Mf9yx13FDRGOz4hUYpuM=

import {
  H,
  W,
  circ,
  at,
  each,
  g,
  leaf,
  line,
  n1,
  path,
  pick,
  range,
  rect,
  rnd,
  sheet,
} from "@/components/ui/cover-art/kit";

export const weave = () => {
  const s = 20;
  return sheet(
    "#f0e3cd",
    each(range(34 * 10), (i) => {
      const x = i % 34,
        y = Math.floor(i / 34),
        v = (x + y) % 2,
        c = v
          ? at(["#26478d", "#26478d", "#17324d", "#d9512c"], x % 4)
          : at(["#f0e3cd", "#e6d2b0", "#f0e3cd", "#e9b949"], y % 4);
      return (
        rect(
          x * s + (v ? 1.5 : 0),
          y * s + (v ? 0 : 1.5),
          v ? s - 3 : s,
          v ? s : s - 3,
          c,
        ) +
        (v
          ? rect(x * s + 5, y * s, 1, s, "#fff", 0, `opacity=".16"`) +
            rect(x * s + 13, y * s, 1, s, "#fff", 0, `opacity=".16"`)
          : rect(x * s, y * s + 6, s, 1, "#7a5a30", 0, `opacity=".2"`) +
            rect(x * s, y * s + 13, s, 1, "#7a5a30", 0, `opacity=".2"`))
      );
    }),
  );
};

export const terrazzo = () => {
  const r = rnd(29),
    c = ["#d9512c", "#24463f", "#e9b949", "#8fb0c0", "#e9a7a0", "#5a4a42"],
    put: [number, number, number][] = [];
  let o = "";
  for (let t = 0; t < 900 && put.length < 130; t++) {
    const s = 5 + r() * r() * 24,
      x = r() * W,
      y = r() * H;
    if (put.some(([a, b, q]) => Math.hypot(a - x, b - y) < q + s + 3)) continue;
    put.push([x, y, s]);
    const n = 5 + Math.floor(r() * 3),
      a0 = r() * 6;
    o += path(
      "M" +
        range(n)
          .map((i) => {
            const a = a0 + (i / n) * 6.283,
              q = s * (0.65 + r() * 0.4);
            return `${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}`;
          })
          .join("L") +
        "Z",
      pick(r, c),
      `stroke-linejoin="round"`,
    );
  }
  return sheet("#f5efe6", o);
};

export const block = () => {
  const b = (x: number, y: number, c: string, k: string) =>
    g(
      `translate(${x} ${y})`,
      each(range(5), (i) => leaf(0, 6, 22, 7, (i - 2) * 36, c)) +
        circ(0, 6, 4.6, k) +
        line("M0 10Q2 20 -4 26", c, 2.4) +
        leaf(-2, 22, 12, 4, 96, c),
    );
  return sheet(
    "#a83a2c",
    each(range(4 * 13), (i) => {
      const r = Math.floor(i / 13),
        x = (i % 13) * 56 + (r % 2) * 28;
      return b(x, 16 + r * 52, "#f6e3c3", "#e9b949");
    }) +
      each(range(4 * 13), (i) => {
        const r = Math.floor(i / 13),
          x = (i % 13) * 56 + (r % 2 ? 0 : 28);
        return circ(x, 24 + r * 52, 2.2, "#f0b97a");
      }),
  );
};

export const tiles = () => {
  const s = 50,
    a = "#26578d",
    b = "#f7f2e6",
    y = "#e9b03b";
  return sheet(
    b,
    each(range(56), (i) => {
      const x = (i % 14) * s,
        q = Math.floor(i / 14) * s;
      return g(
        `translate(${x} ${q})`,
        rect(0, 0, s, s, b, 0, `stroke="#d9d0bb" stroke-width="1"`) +
          each(
            [
              [0, 0],
              [s, 0],
              [s, s],
              [0, s],
            ],
            ([p, o]) => circ(p, o, 0, a),
          ) +
          path(
            "M0 0H19A19 19 0 0 1 0 19ZM50 0V19A19 19 0 0 1 31 0ZM50 50H31A19 19 0 0 1 50 31ZM0 50V31A19 19 0 0 1 19 50Z",
            a,
          ) +
          each(range(4), (k) =>
            g(
              `translate(25 25) rotate(${k * 90})`,
              path(
                "M0 -3C6 -8 6 -14 0 -20C-6 -14 -6 -8 0 -3Z",
                (i + Math.floor(i / 14)) % 2 ? y : a,
              ),
            ),
          ) +
          each(range(4), (k) =>
            g(
              `translate(25 25) rotate(${k * 90 + 45})`,
              rect(-1, -14, 2, 9, a, 1),
            ),
          ) +
          circ(25, 25, 3, (i + Math.floor(i / 14)) % 2 ? a : y),
      );
    }),
  );
};

export const kolam = () => {
  const s = 40,
    k = "#fbf1e2";
  return sheet(
    "#9c3f30",
    each(range(17 * 5), (i) => {
      const a = i % 17,
        b = Math.floor(i / 17),
        x = a * s,
        y = b * s,
        m = Math.abs(a - 8),
        v = (Math.floor((m + b) / 2) + (m % 3 === 0 ? 1 : 0) + b) % 2;
      const d = v
        ? `M${x + 20} ${y}A20 20 0 0 1 ${x} ${y + 20}M${x + s} ${y + 20}A20 20 0 0 0 ${x + 20} ${y + s}`
        : `M${x + 20} ${y}A20 20 0 0 0 ${x + s} ${y + 20}M${x} ${y + 20}A20 20 0 0 1 ${x + 20} ${y + s}`;
      return line(d, k, 5) + line(d, "#9c3f30", 1.4);
    }) +
      each(range(18 * 6), (i) =>
        circ((i % 18) * s, Math.floor(i / 18) * s, 3.4, "#f3b950"),
      ),
  );
};

export const quilt = () => {
  const r = rnd(15),
    c = [
      "#24463f",
      "#d9512c",
      "#e9b949",
      "#f2d7c4",
      "#26478d",
      "#e9a7a0",
      "#7ea393",
    ],
    s = 40;
  return sheet(
    "#f6ecdb",
    each(range(17 * 5), (i) => {
      const x = (i % 17) * s,
        y = Math.floor(i / 17) * s,
        a = pick(r, c),
        b = pick(r, c),
        k = Math.floor(r() * 4);
      return (
        rect(x, y, s, s, "#f6ecdb") +
        (k === 0
          ? path(`M${x} ${y}H${x + s}L${x} ${y + s}Z`, a)
          : k === 1
            ? path(
                `M${x + 20} ${y}L${x + s} ${y + 20}L${x + 20} ${y + s}L${x} ${y + 20}Z`,
                a,
              ) + rect(x + 13, y + 13, 14, 14, b)
            : k === 2
              ? rect(x, y, 20, 20, a) + rect(x + 20, y + 20, 20, 20, b)
              : path(
                  `M${x} ${y}L${x + s} ${y + s}V${y}ZM${x} ${y}V${y + s}H${x + s}Z`,
                  a,
                ) + path(`M${x} ${y}L${x + s} ${y + s}V${y}Z`, b)) +
        line(
          `M${x + 3} ${y + 3}H${x + s - 3}V${y + s - 3}H${x + 3}Z`,
          "#fff",
          0.8,
          `stroke-dasharray="3 3" opacity=".55"`,
        )
      );
    }),
  );
};
