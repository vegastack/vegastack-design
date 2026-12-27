// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

import {
  H,
  circ,
  at,
  each,
  g,
  n1,
  path,
  pick,
  range,
  rect,
  rnd,
  sheet,
} from "@/components/ui/cover-art/kit";

export const tables = () => {
  const r = rnd(41),
    c = ["#d9512c", "#17324d", "#e9b949", "#f2a88d", "#3e7c86", "#8a4f7d"];
  const t = (x: number, y: number, R: number, n: number) =>
    circ(x, y, R, "#fbf3e4") +
    each(range(n), (i) => {
      const a = (i / n) * 6.283 + x;
      return circ(
        x + Math.cos(a) * (R + 17),
        y + Math.sin(a) * (R + 17),
        11,
        pick(r, c),
      );
    }) +
    circ(x - R * 0.3, y, R * 0.2, "#d6c7ae") +
    rect(x + R * 0.1, y - R * 0.3, R * 0.4, R * 0.5, "#c9dbd8", 2);
  return sheet(
    "#cfdcd2",
    t(90, 62, 26, 6) +
      t(236, 128, 34, 8) +
      t(390, 58, 24, 5) +
      t(500, 142, 30, 7) +
      t(628, 56, 28, 6) +
      t(80, 184, 18, 5) +
      t(366, 186, 16, 5),
  );
};

export const crowd = () => {
  const r = rnd(3),
    skin = ["#f0c4a0", "#c98d63", "#8c5a3c", "#e0a87c", "#6b4430"],
    hair = ["#2b2220", "#5a3825", "#a8552e", "#1c2740", "#c9b8a5"],
    cl = [
      "#d9512c",
      "#26478d",
      "#e9b949",
      "#24463f",
      "#8a4f7d",
      "#f2a88d",
      "#3e7c86",
    ];
  return sheet(
    "#f3dcc8",
    each(range(3), (k) =>
      each(range(12), (i) => {
        const x = i * 62 - 20 + (k % 2) * 31,
          y = 58 + k * 52 + r() * 10,
          s = pick(r, skin),
          h = pick(r, hair),
          v = Math.floor(r() * 4);
        return (
          path(
            `M${x - 31} ${y + 90}V${y + 44}A31 24 0 0 1 ${x + 31} ${y + 44}V${y + 90}Z`,
            pick(r, cl),
          ) +
          rect(x - 6, y + 10, 12, 18, s) +
          (v === 1
            ? circ(x, y - 2, 22, h) + rect(x - 22, y - 2, 44, 28, h, 6)
            : "") +
          `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="15" ry="18" fill="${s}"/>` +
          (v === 3 ? circ(x, y - 24, 9, h) : "") +
          path(
            `M${n1(x - 16)} ${n1(y - 3)}A16 18 0 0 1 ${n1(x + 16)} ${n1(y - 3)}Q${n1(x + (v === 2 ? 14 : -4))} ${n1(y - 14)} ${n1(x - 16)} ${n1(y - 3)}Z`,
            h,
          )
        );
      }),
    ),
  );
};

export const talk = () => {
  const head = (x: number, f: number, c: string) =>
    g(
      `translate(${x} 200) scale(${f} 1)`,
      path(
        "M-78 0C-74 -34 -44 -40 -28 -46C-30 -58 -44 -70 -46 -96C-48 -134 -20 -152 8 -150C38 -148 50 -126 48 -106C48 -98 60 -88 62 -80C62 -76 54 -75 52 -72C54 -66 50 -64 51 -60C52 -44 34 -44 22 -42C22 -30 34 -24 44 0Z",
        c,
      ),
    );
  return sheet(
    "#f4d58d",
    head(170, 1, "#24463f") +
      head(510, -1, "#d9512c") +
      each(
        [
          [290, 78, 18, "#fff6e0"],
          [330, 50, 13, "#24463f"],
          [352, 92, 22, "#d9512c"],
          [390, 62, 12, "#fff6e0"],
          [320, 116, 9, "#d9512c"],
          [396, 112, 8, "#24463f"],
        ],
        ([x, y, q, c]) => circ(x, y, q, c),
      ),
  );
};

export const hands = () => {
  const c = [
    "#d9512c",
    "#8c5a3c",
    "#e9b949",
    "#26478d",
    "#f2a88d",
    "#24463f",
    "#c98d63",
    "#8a4f7d",
  ];
  const hand = (x: number, h: number, k: string, a: number) =>
    g(
      `translate(${x} 214) rotate(${a})`,
      rect(-13, -h, 26, h, k, 4) +
        rect(-20, -h - 34, 40, 44, k, 13) +
        each(range(4), (i) =>
          rect(-20 + i * 10.3, -h - 66 + at([9, 1, 0, 8], i), 9, 46, k, 4.5),
        ) +
        g(
          "translate(16 " + (-h - 8) + ") rotate(38)",
          rect(-5, -34, 10, 38, k, 5),
        ),
    );
  return sheet(
    "#dbe7ea",
    each(c, (k, i) =>
      hand(
        46 + i * 85,
        54 + at([30, 64, 20, 74, 40, 70, 26, 56], i),
        k,
        at([-6, 4, -3, 5, -5, 3, -4, 6], i),
      ),
    ),
  );
};

export const dance = () => {
  const f = (x: number, y: number, s: number, a: number, c: string) =>
    g(
      `translate(${x} ${y}) rotate(${a}) scale(${s})`,
      circ(4, -62, 10, c) +
        path(
          "M-4 -50C10 -54 16 -46 14 -34C28 -44 40 -58 52 -66C58 -68 58 -60 54 -56C40 -40 24 -26 14 -20C12 -8 16 2 26 14C38 28 46 40 52 54C52 62 44 60 40 54C28 40 14 30 4 20C-2 34 -14 48 -32 58C-40 60 -42 54 -36 48C-22 36 -14 22 -12 4C-14 -10 -12 -18 -12 -24C-26 -20 -40 -26 -54 -38C-58 -44 -50 -48 -46 -44C-34 -36 -22 -36 -14 -42Z",
          c,
        ),
    );
  return sheet(
    "#f2ead8",
    rect(0, 0, 170, H, "#f1b13b") +
      rect(170, 0, 170, H, "#e9d3e4") +
      rect(340, 0, 170, H, "#cfe0dc") +
      rect(510, 0, 170, H, "#f0a58a") +
      f(82, 112, 1.25, -8, "#1f4fa3") +
      f(256, 112, 1.25, 14, "#c93b2b") +
      f(424, 112, 1.25, -16, "#1f4fa3") +
      f(596, 112, 1.25, 8, "#24463f"),
  );
};

export const walkers = () => {
  const r = rnd(51),
    c = ["#d9512c", "#26478d", "#24463f", "#e9b949", "#8a4f7d", "#17324d"];
  return sheet(
    "#eadfce",
    each(range(9), (i) => rect(i * 80 - 10, 0, 34, H, "#f5eee1")) +
      each(range(17), (i) => {
        const x = 20 + i * 40 + r() * 16,
          y = 20 + ((i * 67) % 140),
          k = pick(r, c);
        return (
          path(
            `M${n1(x)} ${n1(y + 4)}l58 30l-5 9l-58 -30Z`,
            "#b9a88f",
            `opacity=".55"`,
          ) +
          `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="13" ry="8.5" fill="${k}" transform="rotate(${n1(r() * 50 - 25)} ${n1(x)} ${n1(y)})"/>` +
          circ(x, y, 6, pick(r, ["#2b2220", "#5a3825", "#a8552e"]))
        );
      }),
  );
};
