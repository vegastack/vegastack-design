// @vegastack cover@0.205.10 sha256-FS9Y9OY85O7xzbHrcE8A9M0Mf9yx13FDRGOz4hUYpuM=

import {
  H,
  W,
  circ,
  at,
  each,
  g,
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

export const desk = () =>
  sheet(
    "#efc9b0",
    rect(0, 150, W, 50, "#9a5a3f") +
      rect(0, 150, W, 5, "#b57353") +
      line("M150 150V96L196 52", "#24304a", 6) +
      g(
        "translate(196 52) rotate(28)",
        path("M-24 0A24 24 0 0 1 24 0L34 14H-34Z", "#d9512c"),
      ) +
      path("M176 74L120 150H290L228 66Z", "#ffe7a8", `opacity=".5"`) +
      rect(128, 145, 44, 6, "#24304a", 3) +
      rect(300, 136, 120, 14, "#24463f", 2) +
      rect(308, 123, 104, 13, "#f3e2b8", 2) +
      rect(296, 111, 112, 12, "#d9512c", 2) +
      path("M340 111C340 94 360 94 362 82C368 96 384 96 380 111Z", "#f1b13b") +
      rect(474, 112, 46, 38, "#fbf3e4", 7) +
      line("M520 120Q538 120 536 131Q534 140 520 140", "#fbf3e4", 5) +
      line(
        "M488 102Q482 94 490 86M504 102Q498 94 506 86",
        "#fbf3e4",
        3,
        `opacity=".8"`,
      ) +
      rect(570, 118, 34, 32, "#3e7c86", 3) +
      line("M578 118L570 78M587 118V70M596 118L606 82", "#24304a", 4) +
      circ(570, 77, 4, "#f1b13b"),
  );

export const tools = () => {
  const k = "#f5efe2";
  return sheet(
    "#2f6f73",
    each(range(15 * 5), (i) =>
      circ(23 + (i % 15) * 45, 20 + Math.floor(i / 15) * 40, 1.8, "#235659"),
    ) +
      g(
        "translate(110 28)",
        rect(-6, 0, 12, 96, "#e9b949", 6) +
          path("M-34 -6H22Q34 -6 36 8H18V16H-34Z", k),
      ) +
      g(
        "translate(210 24)",
        path("M-14 0A18 18 0 1 0 14 0V16H-14Z", k) +
          rect(-8, 28, 16, 110, k, 8) +
          circ(0, 128, 4, "#2f6f73"),
      ) +
      g(
        "translate(312 26)",
        path("M0 0L58 128L-4 128Z", "#d9512c") +
          path("M12 62L32 108L10 108Z", "#2f6f73"),
      ) +
      g(
        "translate(420 26)",
        rect(-5, 0, 10, 72, k, 3) + rect(-11, 70, 22, 66, "#e9b949", 10),
      ) +
      g(
        "translate(516 26)",
        rect(-30, 6, 60, 60, "#e9b949", 14) +
          circ(0, 36, 18, "#2f6f73") +
          circ(0, 36, 8, k) +
          path("M30 56H72V66H30Z", k) +
          each(range(4), (i) => rect(38 + i * 9, 58, 1.6, 6, "#2f6f73")),
      ) +
      g(
        "translate(630 30)",
        line("M-14 0L14 110M14 0L-14 110", k, 9) +
          circ(-15, 122, 13, "none", `stroke="#d9512c" stroke-width="7"`) +
          circ(15, 122, 13, "none", `stroke="#d9512c" stroke-width="7"`),
      ),
  );
};

export const boxes = () => {
  const r = rnd(17),
    c = [
      ["#dcae76", "#c08f58", "#ecca9b"],
      ["#c9965b", "#a97844", "#dcb17c"],
      ["#e6bf8b", "#c99e68", "#f3d9b0"],
    ] as const;
  const iso = (
    x: number,
    y: number,
    s: number,
    h: number,
    [a, b, t]: readonly [string, string, string],
    m: boolean,
  ) =>
    path(
      `M${x} ${y}L${x + s} ${y - s / 2}L${x + 2 * s} ${y}L${x + s} ${y + s / 2}Z`,
      t,
    ) +
    path(
      `M${x} ${y}L${x + s} ${y + s / 2}V${y + s / 2 + h}L${x} ${y + h}Z`,
      a,
    ) +
    path(
      `M${x + 2 * s} ${y}L${x + s} ${y + s / 2}V${y + s / 2 + h}L${x + 2 * s} ${y + h}Z`,
      b,
    ) +
    path(
      `M${x + s * 0.42} ${y - s * 0.21}L${x + s * 0.58} ${y - s * 0.29}L${x + s * 1.58} ${y + s * 0.21}L${x + s * 1.42} ${y + s * 0.29}Z`,
      "#f8ead0",
      `opacity=".75"`,
    ) +
    (m ? path(`M${x + 8} ${y + 14}l14 7v10l-14 -7Z`, "#d9512c") : "");
  return sheet(
    "#5b7f86",
    each(range(4), (k) =>
      each(range(9), (i) => {
        const y = 40 + k * 42 + (i % 2) * 21;
        return iso(
          i * 84 - 40,
          y + (r() > 0.82 ? -22 : 0),
          42,
          60,
          pick(r, c),
          r() > 0.6,
        );
      }),
    ),
  );
};

export const shelf = () => {
  const r = rnd(23),
    c = [
      "#d9512c",
      "#24463f",
      "#e9b949",
      "#26478d",
      "#f2d7c4",
      "#8a4f7d",
      "#7ea393",
      "#17324d",
    ];
  let o = "",
    x = -4;
  for (const [b, m] of [
    [94, 80],
    [194, 82],
  ] as const) {
    x = 6;
    while (x < 672) {
      if (r() > 0.9) {
        o += circ(x + 17, b - 17, 17, pick(r, c));
        x += 40;
        continue;
      }
      const w = 9 + r() * 17,
        h = m * (0.62 + r() * 0.3),
        k = pick(r, c),
        t = r() > 0.88 ? 12 : 0;
      o += g(
        `translate(${n1(x)} ${b}) rotate(${t ? -t : 0})`,
        rect(0, -h, w, h, k, 1) +
          rect(0, -h * 0.82, w, 3, "#f8efdd", 0, `opacity=".7"`) +
          rect(0, -h * 0.2, w, 2, "#f8efdd", 0, `opacity=".7"`),
      );
      x += w + 1.6 + (t ? 18 : 0);
    }
    o += rect(0, b, W, 6, "#7a4b34");
  }
  return sheet("#f3e2c9", o);
};

export const blueprint = () => {
  const k = "#dfeaf8";
  return sheet(
    "#1f4f94",
    each(range(35), (i) => rect(i * 20, 0, 0.6, H, "#4b76b5")) +
      each(range(11), (i) => rect(0, i * 20, W, 0.6, "#4b76b5")) +
      line(
        "M100 40H400V160H100ZM220 40V104M220 128V160M100 104H164M188 104H300M300 40V74M300 98V160M400 80H560V160H400M480 80V120",
        k,
        3,
      ) +
      line(
        "M220 104A24 24 0 0 1 244 128M188 104A24 24 0 0 0 164 128M300 74A24 24 0 0 1 324 98",
        k,
        1,
      ) +
      line(
        "M100 22H400M100 17V27M400 17V27M582 80V160M577 80H587M577 160H587",
        k,
        1,
      ) +
      each(
        [
          [160, 72],
          [260, 72],
          [350, 118],
          [440, 112],
          [520, 136],
          [160, 134],
        ],
        ([x, y]) =>
          circ(x, y, 7, "none", `stroke="#ffd27d" stroke-width="1.6"`) +
          line(
            `M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`,
            "#ffd27d",
            1.2,
          ),
      ),
  );
};

export const ledger = () =>
  sheet(
    "#e7efe2",
    each(range(12), (i) => {
      const h = 26 + i * 9 + (i % 3) * 13;
      return rect(
        34 + i * 53,
        200 - h,
        34,
        h,
        at(["#24463f", "#7ea393", "#e9b949"], i % 3),
        3,
      );
    }) +
      line(
        smooth(
          range(12).map((i) => [
            51 + i * 53,
            146 - i * 8.4 - (i % 3) * 11 - 14,
          ]),
        ),
        "#d9512c",
        4,
      ) +
      each(range(12), (i) =>
        circ(
          51 + i * 53,
          146 - i * 8.4 - (i % 3) * 11 - 14,
          5.5,
          "#e7efe2",
          `stroke="#d9512c" stroke-width="3.4"`,
        ),
      ) +
      each(
        [
          [92, 40, 22],
          [150, 62, 15],
          [196, 34, 11],
        ],
        ([x, y, q]) =>
          circ(x, y, q, "#e9b949") +
          circ(x, y, q * 0.72, "none", `stroke="#b98a22" stroke-width="1.6"`),
      ),
  );
