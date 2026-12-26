// @vegastack cover@0.205.10 sha256-iaujHLiUvlcXgbA+3lv8KLjTV4qcxkasGWwk3I6BJ88=

import {
  W,
  circ,
  at,
  each,
  hill,
  lin,
  line,
  n1,
  path,
  pick,
  range,
  rect,
  rnd,
  sheet,
  smooth,
} from "@/components/ui/cover-art/kit";

export const dunes = () => {
  const [d, u] = lin(["#f7d7b0", "#f2a878", "#e88a63"]);
  return sheet(
    u,
    circ(500, 66, 34, "#fff0d2") +
      hill((x) => 104 + 22 * Math.sin(x / 120), "#dd7f52") +
      hill((x) => 132 + 26 * Math.sin(x / 150 + 2), "#c2623f") +
      hill((x) => 158 + 18 * Math.sin(x / 105 + 4), "#94432f") +
      hill((x) => 182 + 10 * Math.sin(x / 90 + 1), "#612a26"),
    { defs: d, grain: 0.28 },
  );
};

export const mist = () => {
  const [d, u] = lin(["#dfe9ea", "#f2ede0"]);
  const r = rnd(5);
  return sheet(
    u,
    circ(210, 60, 26, "#fbf8ee") +
      each(range(5), (k) => {
        const o = range(30).map(() => r() * 30),
          c = at(["#bccfd1", "#94b0b5", "#688c93", "#3f676f", "#1f434b"], k);
        return path(
          `M-20 260` +
            each(
              range(24),
              (i) =>
                `L${i * 32 - 20} ${n1(78 + k * 26 - (i % 2 ? 26 : 0) - at(o, i) * (1 - k * 0.1) - 12 * Math.sin(i / 3 + k * 1.7))}`,
            ) +
            `L720 260Z`,
          c,
        );
      }),
    { defs: d, grain: 0.2 },
  );
};

export const moonsea = () => {
  const [d, u] = lin(["#0f1d3d", "#26406f", "#5c77a4"]);
  const r = rnd(9);
  return sheet(
    u,
    each(range(46), () =>
      circ(
        r() * W,
        r() * 90,
        0.5 + r(),
        "#e6ecf8",
        `opacity="${n1(0.3 + r() * 0.6)}"`,
      ),
    ) +
      circ(430, 62, 30, "#f6ecd0") +
      rect(0, 122, W, 78, "#13264c") +
      each(range(26), (i) => {
        const y = 126 + i * 2.8,
          w = 16 + r() * 60 + i;
        return rect(
          430 - w / 2 + (r() - 0.5) * 14,
          y,
          w,
          1.6,
          "#f6ecd0",
          1,
          `opacity="${n1(0.8 - i * 0.025)}"`,
        );
      }) +
      path("M0 122L60 106L128 116L190 98L262 122Z", "#0c1833"),
    { defs: d, grain: 0.2 },
  );
};

export const islands = () => {
  const r = rnd(21);
  const isl = (x: number, y: number, s: number) => {
    const p = range(11).map((i) => {
      const a = (i / 11) * 6.283,
        q = s * (0.72 + r() * 0.5);
      return [x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q] as const;
    });
    const sc = (f: number) =>
      p.map(([a, b]) => [x + (a - x) * f, y + (b - y) * f] as const);
    return (
      path(smooth(sc(1.5), true), "#7fc4c4") +
      path(smooth(sc(1.22), true), "#a9dcd2") +
      path(smooth(p, true), "#f3e2b8") +
      path(smooth(sc(0.78), true), "#7ba05b") +
      path(smooth(sc(0.46), true), "#4c7a45")
    );
  };
  return sheet(
    "#4fa3b0",
    isl(120, 66, 34) +
      isl(330, 118, 46) +
      isl(560, 62, 30) +
      isl(500, 170, 18) +
      isl(210, 176, 14) +
      isl(640, 150, 22) +
      line("M196 84Q250 60 280 92", "#e9f6f4", 1.6, `stroke-dasharray="1 7"`) +
      line("M410 108Q470 60 512 66", "#e9f6f4", 1.6, `stroke-dasharray="1 7"`),
  );
};

export const fields = () =>
  sheet(
    "#f5d98c",
    circ(560, 44, 22, "#fff6dc") +
      hill((x) => 66 + 8 * Math.sin(x / 140), "#c3b355") +
      path("M-20 82L720 74V260H-20Z", "#7d9a3f") +
      each(range(17), (i) => {
        const x = -340 + i * 85;
        return path(
          `M340 74L${x} 200H${x + 42}Z`,
          i % 2 ? "#5c7d30" : "#a3b04a",
        );
      }) +
      rect(470, 52, 26, 22, "#f8f1e0") +
      path("M464 54L483 38L502 54Z", "#b8452f") +
      each(
        [96, 122, 604, 632],
        (x, i) =>
          `<ellipse cx="${x}" cy="${62 - (i % 2) * 4}" rx="9" ry="15" fill="#45672d"/>`,
      ),
    { grain: 0.16 },
  );

export const birch = () => {
  const r = rnd(4);
  return sheet(
    "#f0b24a",
    each(range(16), (i) =>
      circ(
        r() * W,
        r() * 120,
        34 + r() * 30,
        pick(r, ["#e9912f", "#f6c76a", "#db7a26"]),
        `opacity=".75"`,
      ),
    ) +
      each(range(15), (i) => {
        const x = i * 47 + r() * 18,
          w = 9 + r() * 10;
        return (
          rect(x, -5, w, 210, "#fbf6ea") +
          each(range(7), () => {
            const y = r() * 200,
              q = w * (0.3 + r() * 0.4);
            return rect(r() > 0.5 ? x : x + w - q, y, q, 2.4, "#3b3430", 1);
          })
        );
      }) +
      hill((x) => 186 + 6 * Math.sin(x / 60), "#b85c1e"),
    { grain: 0.14 },
  );
};
