// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

import {
  H,
  W,
  circ,
  at,
  each,
  g,
  leaf,
  lin,
  line,
  n1,
  path,
  pick,
  range,
  rect,
  rnd,
  sheet,
} from "@/components/ui/cover-art/kit";

export const cutouts = () => {
  const c = [
    ["#1f4fa3", "#f4ead9"],
    ["#f1b13b", "#1f7a5c"],
    ["#f4ead9", "#d9512c"],
    ["#e9a7a0", "#24463f"],
    ["#1f7a5c", "#f1b13b"],
    ["#f4ead9", "#1f4fa3"],
    ["#d9512c", "#f4ead9"],
  ] as const;
  const w = W / 7;
  const frond = (x: number, k: string) =>
    each(
      range(6),
      (q) =>
        leaf(x, 184 - q * 26, 44 - q * 3, 11, 58, k) +
        leaf(x, 184 - q * 26, 44 - q * 3, 11, -58, k),
    ) +
    leaf(x, 46, 36, 10, 0, k) +
    rect(x - 2.5, 40, 5, 152, k, 2);
  return sheet(
    "#f4ead9",
    each(
      c,
      ([b, k], i) =>
        rect(i * w, 0, w + 1, H, b) +
        (i % 2
          ? frond(i * w + w / 2, k)
          : each(range(5), (q) =>
              leaf(
                i * w + w / 2,
                190 - q * 14,
                74 + q * 16,
                13,
                (q - 2) * 26,
                k,
              ),
            )),
    ),
  );
};

export const citrus = () => {
  const r = rnd(6),
    s = (x: number, y: number, R: number, a: string, b: string) =>
      circ(x, y, R, a) +
      circ(x, y, R * 0.9, "#fff4dc") +
      each(range(9), (i) =>
        g(
          `translate(${x} ${y}) rotate(${i * 40 + x})`,
          path(
            `M0 ${-R * 0.1}L${R * 0.24} ${-R * 0.72}Q0 ${-R * 0.92} ${-R * 0.24} ${-R * 0.72}Z`,
            b,
          ),
        ),
      );
  return sheet(
    "#cfe5dc",
    each(
      [
        [60, 60, 48, 0],
        [170, 146, 42, 1],
        [272, 52, 40, 2],
        [372, 138, 54, 0],
        [490, 56, 44, 1],
        [586, 146, 48, 2],
        [664, 40, 38, 0],
        [54, 178, 26, 2],
        [470, 178, 24, 0],
      ],
      ([x, y, R, k]) =>
        s(
          x,
          y,
          R,
          at(["#ef8a2b", "#f3c530", "#e2574c"], k),
          at(["#f7a94e", "#f9d95f", "#ee8279"], k),
        ),
    ) +
      each(
        [
          [120, 74, 30],
          [226, 116, -40],
          [330, 66, 60],
          [434, 98, 10],
          [544, 100, -30],
          [622, 88, 40],
        ],
        ([x, y, a]) => leaf(x, y, 34, 9, a, "#24704f", "#cfe5dc"),
      ),
  );
};

export const vases = () =>
  sheet(
    "#f1ddc9",
    rect(0, 158, W, 42, "#c98d63") +
      each(
        [
          [86, 60, "#24463f", 0],
          [204, 78, "#d9512c", 1],
          [330, 52, "#f8efdd", 2],
          [456, 70, "#26478d", 0],
          [586, 58, "#e9b949", 1],
        ],
        ([x, h, c, k]) =>
          (k === 0
            ? each(range(5), (i) =>
                leaf(
                  x,
                  166 - h,
                  74 + (i % 2) * 14,
                  9,
                  (i - 2) * 22,
                  i % 2 ? "#4c7a45" : "#7ea05b",
                ),
              )
            : k === 1
              ? each(
                  range(3),
                  (i) =>
                    line(
                      `M${x} ${166 - h}Q${x + (i - 1) * 12} ${110 - h * 0.4} ${x + (i - 1) * 32} ${52 + (i % 2) * -14}`,
                      "#4c7a45",
                      3,
                    ) +
                    circ(
                      x + (i - 1) * 32,
                      50 + (i % 2) * -14,
                      15,
                      at(["#f1b13b", "#e9a7a0", "#f1b13b"], i),
                    ) +
                    circ(x + (i - 1) * 32, 50 + (i % 2) * -14, 5, "#7a4b34"),
                )
              : each(
                  range(4),
                  (i) =>
                    line(
                      `M${x} ${166 - h}Q${x + (i - 1.5) * 10} 90 ${x + (i - 1.5) * 26} 34`,
                      "#7a4b34",
                      2,
                    ) +
                    each(range(5), (q) =>
                      circ(
                        x + (i - 1.5) * (26 - q * 3.4),
                        34 + q * 13,
                        5,
                        "#d9512c",
                      ),
                    ),
                )) +
          path(
            `M${x - 11} ${168 - h}H${x + 11}C${x + 11} ${180 - h} ${x + 30} ${182 - h * 0.6} ${x + 26} 160C${x + 24} 170 ${x + 18} 172 ${x + 16} 172H${x - 16}C${x - 18} 172 ${x - 24} 170 ${x - 26} 160C${x - 30} ${182 - h * 0.6} ${x - 11} ${180 - h} ${x - 11} ${168 - h}Z`,
            c,
          ),
      ),
  );

export const ferns = () => {
  const fr = (x: number, y: number, a: number, l: number, c: string) =>
    g(
      `translate(${x} ${y}) rotate(${a})`,
      line(`M0 0Q${l * 0.1} ${-l * 0.5} 0 ${-l}`, c, 2.4) +
        each(range(13), (i) => {
          const t = (i + 1) / 14,
            q = (1 - t) * l * 0.36 + 5;
          return (
            leaf(l * 0.1 * 2 * t * (1 - t), -l * t, q, q * 0.2, 64, c) +
            leaf(l * 0.1 * 2 * t * (1 - t), -l * t, q, q * 0.2, -64, c)
          );
        }),
    );
  return sheet(
    "#12382f",
    fr(60, 214, 14, 190, "#2c6a53") +
      fr(190, 220, -16, 210, "#4f9272") +
      fr(300, 216, 22, 180, "#2c6a53") +
      fr(410, 222, -8, 214, "#8dbb93") +
      fr(530, 216, 18, 196, "#4f9272") +
      fr(640, 220, -20, 200, "#2c6a53") +
      fr(120, 226, 30, 150, "#8dbb93") +
      fr(600, 226, 6, 130, "#d8c56a") +
      fr(356, 226, -30, 130, "#d8c56a"),
  );
};

export const poppies = () => {
  const r = rnd(13),
    [d, u] = lin(["#f8ebd6", "#f0d3b4"]);
  return sheet(
    u,
    each(range(38), (i) => {
      const x = r() * 700,
        h = 50 + r() * 60;
      return line(
        `M${n1(x)} 204Q${n1(x + 8)} ${n1(200 - h * 0.5)} ${n1(x + r() * 16 - 8)} ${n1(200 - h)}`,
        "#6f8f56",
        1.8,
      );
    }) +
      each(range(17), (i) => {
        const x = 18 + i * 41 + r() * 16,
          y = 44 + r() * 84,
          s = 17 + r() * 14,
          c = pick(r, ["#d8402b", "#e4623d", "#c52f2a", "#ec8a62"]);
        return (
          line(
            `M${n1(x)} ${n1(y)}Q${n1(x + 10)} ${n1((y + 200) / 2)} ${n1(x - 4)} 204`,
            "#4f7345",
            2.4,
          ) +
          g(
            `translate(${n1(x)} ${n1(y)}) rotate(${n1(r() * 50 - 25)})`,
            path(
              `M${n1(-s)} ${n1(-s * 0.3)}C${n1(-s)} ${n1(-s * 1.1)} ${n1(-s * 0.2)} ${n1(-s * 0.9)} 0 ${n1(-s * 0.5)}C${n1(s * 0.2)} ${n1(-s * 0.9)} ${n1(s)} ${n1(-s * 1.1)} ${n1(s)} ${n1(-s * 0.3)}C${n1(s)} ${n1(s * 0.6)} ${n1(-s)} ${n1(s * 0.6)} ${n1(-s)} ${n1(-s * 0.3)}Z`,
              c,
            ) +
              `<ellipse cx="0" cy="${n1(-s * 0.1)}" rx="${n1(s * 0.34)}" ry="${n1(s * 0.24)}" fill="#33211f"/>`,
          )
        );
      }),
    { defs: d, grain: 0.16 },
  );
};

export const sill = () =>
  sheet(
    "#bcd7dd",
    each(
      [0, 1, 2, 3],
      (i) =>
        rect(14 + i * 166, -10, 154, 160, "#dff0ee") +
        circ(14 + i * 166 + 110, 40, 0, "#fff"),
    ) +
      circ(430, 52, 26, "#fbe6a6") +
      each(range(4), (i) => rect(i * 166, 0, 14, 158, "#fbf6ea")) +
      rect(664, 0, 16, 158, "#fbf6ea") +
      rect(0, 150, W, 14, "#fbf6ea") +
      rect(0, 164, W, 36, "#e4d6bf") +
      each(
        [
          [92, 0],
          [250, 1],
          [342, 2],
          [424, 0],
          [580, 1],
        ],
        ([x, k]) =>
          (k === 0
            ? each(range(6), (i) =>
                leaf(
                  x,
                  118,
                  60,
                  8,
                  (i - 2.5) * 24,
                  i % 2 ? "#2f6b4c" : "#58916a",
                ),
              )
            : k === 1
              ? rect(x - 15, 60, 30, 64, "#3c7a55", 15) +
                rect(x + 13, 78, 20, 11, "#3c7a55", 5) +
                rect(x + 23, 62, 11, 26, "#3c7a55", 5) +
                each(range(5), (i) =>
                  rect(x - 1, 68 + i * 11, 2, 5, "#bfe0c4", 1),
                )
              : each(range(7), (i) =>
                  circ(
                    x + (i - 3) * 9,
                    106 - Math.abs(3 - i) * -5,
                    11,
                    i % 2 ? "#6aa377" : "#3c7a55",
                  ),
                )) +
          path(
            `M${x - 22} 118H${x + 22}L${x + 16} 152H${x - 16}Z`,
            at(["#c8553d", "#e9b949", "#26478d"], k),
          ),
      ),
  );
