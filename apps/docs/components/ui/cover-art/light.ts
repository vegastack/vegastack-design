// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

import {
  W,
  circ,
  each,
  g,
  lin,
  line,
  path,
  rect,
  sheet,
} from "@/components/ui/cover-art/kit";

const glow = (
  bg: string,
  spots: readonly (readonly [
    number,
    number,
    number,
    number,
    string,
    number?,
  ])[],
  extra = "",
) => {
  const i = "blur";
  return sheet(
    bg,
    `<g filter="url(#${i})">${each(spots, ([x, y, a, b, c, o = 1]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" opacity="${o}"/>`)}</g>${extra}`,
    {
      grain: 0.34,
      defs: `<filter id="${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>`,
    },
  );
};
export const aurora = () =>
  glow("#0f2540", [
    [120, 60, 170, 60, "#1fa28a"],
    [330, 120, 200, 46, "#2f6fd1"],
    [520, 50, 160, 60, "#7ad9a5", 0.9],
    [620, 160, 140, 50, "#7a4fd0", 0.8],
  ]);

export const peach = () =>
  glow("#fbe3cf", [
    [90, 40, 170, 90, "#ff9f7a"],
    [340, 170, 220, 70, "#ffd27d"],
    [590, 60, 170, 90, "#f28bb0"],
    [360, 10, 120, 50, "#fff4e4"],
  ]);

export const sky = () =>
  glow("#cfe4f7", [
    [100, 170, 190, 60, "#fdf3e4"],
    [300, 20, 220, 60, "#7fb2ea"],
    [560, 150, 190, 60, "#ffffff"],
    [600, 20, 170, 50, "#5e95dc"],
    [380, 130, 90, 30, "#ffe3c7", 0.9],
  ]);

export const ember = () =>
  glow("#2a1220", [
    [340, 210, 260, 90, "#ff6a3d"],
    [340, 200, 130, 60, "#ffc46b"],
    [90, 40, 170, 60, "#6a2347"],
    [600, 50, 170, 60, "#7a2f6d"],
  ]);

export const lamps = () => {
  const [d, u] = lin(["#1a2238", "#2c3a5c"]);
  const [d2, u2] = lin(["#ffe6a6", "rgb(255 214 120/0)"], "beam");
  return sheet(
    u,
    each(
      [
        [70, 52, 1],
        [180, 78, 0.8],
        [292, 44, 1.15],
        [404, 72, 0.9],
        [512, 50, 1.05],
        [620, 80, 0.85],
      ],
      ([x, y, s]) =>
        line(`M${x} 0V${y}`, "#8390ad", 1.6) +
        path(
          `M${x - 20 * s} ${y + 18 * s}L${x - 66 * s} 206H${x + 66 * s}L${x + 20 * s} ${y + 18 * s}Z`,
          u2,
          `opacity=".75"`,
        ) +
        path(
          `M${x - 22 * s} ${y + 18 * s}A22 22 0 0 1 ${x + 22 * s} ${y + 18 * s}Z`,
          "#e8743b",
        ) +
        circ(x, y + 18 * s, 6 * s, "#fff6d8"),
    ) + rect(0, 190, W, 10, "#141b2e", 0, `opacity=".6"`),
    { defs: d + d2, grain: 0.16 },
  );
};

export const prism = () =>
  sheet(
    "#f5f1ea",
    each(
      ["#e4572e", "#f0a030", "#f3cf45", "#3f9b72", "#2f74c0", "#6a4fb0"],
      (c, i) =>
        path(
          `M330 ${92 + i * 3}L700 ${18 + i * 30}V${48 + i * 30}L330 ${95 + i * 3}Z`,
          c,
          `opacity=".86" style="mix-blend-mode:multiply"`,
        ),
    ) +
      path("M-10 150L300 98L302 104L-10 162Z", "#d9d2c4") +
      path("M314 26L388 168H240Z", "#cfdbe8", `opacity=".9"`) +
      path("M314 26L388 168L330 150Z", "#a9bdd3") +
      path("M314 26L240 168L330 150Z", "#e3ebf3"),
    { grain: 0.16 },
  );
