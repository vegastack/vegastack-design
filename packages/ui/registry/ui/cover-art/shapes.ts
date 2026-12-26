// @vegastack cover@0.205.10 sha256-FS9Y9OY85O7xzbHrcE8A9M0Mf9yx13FDRGOz4hUYpuM=

import {
  H,
  W,
  arch,
  circ,
  at,
  each,
  g,
  path,
  pick,
  range,
  rect,
  rnd,
  semi,
  sheet,
} from "@/components/ui/cover-art/kit";

export const arches = () =>
  sheet(
    "#efdfee",
    each(
      [
        [-14, 150, 92, "#b57bb5"],
        [148, 168, 128, "#dfbfe0"],
        [328, 104, 168, "#6a3169"],
        [452, 104, 124, "#b57bb5"],
        [572, 150, 142, "#dfbfe0"],
      ],
      ([x, w, h, c], i) =>
        arch(x, w, h, c) +
        arch(
          x + w * 0.11,
          w * 0.78,
          h - w * 0.11,
          at(["#dfbfe0", "#efdfee", "#b57bb5", "#dfbfe0", "#b57bb5"], i),
        ) +
        arch(
          x + w * 0.22,
          w * 0.56,
          h - w * 0.22,
          at(["#6a3169", "#f2a070", "#dfbfe0", "#6a3169", "#f2a070"], i),
        ),
    ),
  );

export const quarters = () => {
  const r = rnd(11),
    c = ["#e4572e", "#17324d", "#f0b429", "#8fb8c9", "#f4ead9", "#f4ead9"],
    s = 50;
  return sheet(
    "#f4ead9",
    each(range(56), (i) => {
      const x = (i % 14) * s,
        y = Math.floor(i / 14) * s,
        a = pick(r, [0, 90, 180, 270]),
        k = pick(r, c),
        b = pick(r, ["#f4ead9", "#eadcc4"]);
      return (
        rect(x, y, s, s, b) +
        g(
          `translate(${x + 25} ${y + 25}) rotate(${a})`,
          r() > 0.18
            ? path(`M-25 -25H25A50 50 0 0 1 -25 25Z`, k)
            : circ(0, 0, 14, k),
        )
      );
    }),
  );
};

export const balance = () =>
  sheet(
    "#f3e7d6",
    semi(150, 150, 110, 0, "#d9512c") +
      semi(330, 150, 84, 0, "#24463f") +
      circ(330, 36, 30, "#f1b13b") +
      rect(0, 150, W, 50, "#e8d5ba") +
      semi(520, 150, 96, 0, "#e9a7a0") +
      semi(520, 150, 58, 0, "#24463f") +
      rect(425, 92, 26, 58, "#17324d") +
      circ(150, 40 + 0, 0, "#000") +
      circ(600, 40, 12, "#d9512c"),
  );

export const slats = () =>
  sheet(
    "#f6d9c4",
    circ(340, 104, 82, "#e2502f") +
      each(range(12), (i) =>
        rect(0, 60 + i * 13, W, 1.5 + i * 1.05, "#f6d9c4"),
      ) +
      rect(0, 176, W, 24, "#24304a"),
  );

export const totem = () =>
  sheet(
    "#dfe6dd",
    each(
      [
        ["#24463f", "#e9a23b", "#d9512c", "#f4efe3"],
        ["#d9512c", "#24463f", "#f4efe3", "#7ea393"],
        ["#e9a23b", "#f4efe3", "#24463f", "#d9512c"],
        ["#7ea393", "#d9512c", "#e9a23b", "#24463f"],
        ["#24463f", "#f4efe3", "#7ea393", "#e9a23b"],
        ["#f4efe3", "#d9512c", "#24463f", "#7ea393"],
        ["#e9a23b", "#7ea393", "#d9512c", "#24463f"],
      ],
      (c, i) => {
        const x = 50 + i * 97;
        const f: ((y: number) => string)[] = [
          (y) => circ(x, y, 25, c[0]),
          (y) => rect(x - 25, y - 25, 50, 50, c[1]),
          (y) => semi(x, y + 13, 25, 0, c[2]),
          (y) =>
            path(
              `M${x - 25} ${y + 25}L${x} ${y - 25}L${x + 25} ${y + 25}Z`,
              c[3],
            ),
          (y) =>
            path(`M${x - 25} ${y - 25}H${x + 25}L${x - 25} ${y + 25}Z`, c[2]),
        ];
        return each(range(4), (k) => at(f, (k * 2 + i * 3) % 5)(25 + k * 50));
      },
    ),
  );

export const rings = () =>
  sheet(
    "#e3e9f6",
    each(
      [
        [
          110,
          124,
          ["#26478d", "#5f80c4", "#a9bfe6", "#f3f0e7", "#e8743b", "#26478d"],
        ],
        [
          344,
          74,
          ["#f0b9a0", "#e8743b", "#f7dccb", "#26478d", "#f3f0e7", "#e8743b"],
        ],
        [
          570,
          132,
          ["#24463f", "#7ea393", "#cfe0d6", "#f0b429", "#f3f0e7", "#24463f"],
        ],
      ],
      ([x, y, c]) => each(c, (k, i) => circ(x, y, 118 - i * 20, k)),
    ),
  );
