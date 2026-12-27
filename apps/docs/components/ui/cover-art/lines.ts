// @vegastack cover@0.205.10 sha256-ztKSXQmDbapOvfL+suanizohtbbjWpDeO6k6o4ICumM=

import {
  type Point,
  at,
  H,
  W,
  circ,
  each,
  line,
  n1,
  pick,
  range,
  rect,
  rnd,
  sheet,
  smooth,
} from "@/components/ui/cover-art/kit";

export const contours = () => {
  const f = (x: number, y: number) =>
    Math.sin(x / 74) * 1.1 +
    Math.cos(y / 42 + x / 160) +
    Math.sin((x + y * 2) / 120) * 0.9;
  const st = 5,
    nx = W / st,
    ny = H / st;
  let out = "";
  for (let L = -11; L <= 11; L++) {
    const v = L * 0.24;
    let d = "";
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const x = i * st,
          y = j * st,
          q = [f(x, y), f(x + st, y), f(x + st, y + st), f(x, y + st)],
          P: Point[] = [
            [x, y],
            [x + st, y],
            [x + st, y + st],
            [x, y + st],
          ],
          h: [number, number][] = [];
        for (let k = 0; k < 4; k++) {
          const a = at(q, k),
            b = at(q, (k + 1) % 4);
          if (a < v !== b < v) {
            const t = (v - a) / (b - a),
              A = at(P, k),
              B = at(P, (k + 1) % 4);
            h.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
          }
        }
        const [from, to] = h;
        if (from && to)
          d += `M${n1(from[0])} ${n1(from[1])}L${n1(to[0])} ${n1(to[1])}`;
      }
    out += line(d, L % 4 === 0 ? "#d9512c" : "#2f5d50", L % 4 === 0 ? 1.8 : 1);
  }
  return sheet("#eef0e2", out);
};

export const reeds = () => {
  const r = rnd(12);
  return sheet(
    "#f3ead9",
    each(range(3), (k) =>
      each(range(136), (i) => {
        const x = i * 5 + 1,
          y = 70 + k * 40 + 26 * Math.sin(x / (70 + k * 26) + k * 2) + r() * 12;
        return rect(
          x,
          y,
          2.4,
          210 - y,
          at(["#e9b08c", "#3e7c86", "#17324d"], k),
          1.2,
        );
      }),
    ) + circ(520, 48, 24, "#d9512c"),
  );
};

export const moire = () =>
  sheet(
    "#f4efe4",
    each(
      [
        [270, "#26478d"],
        [410, "#d9512c"],
      ],
      ([x, c]) =>
        each(range(32), (i) =>
          circ(
            x,
            100,
            6 + i * 9,
            "none",
            `stroke="${c}" stroke-width="2.6" opacity=".85" style="mix-blend-mode:multiply"`,
          ),
        ),
    ),
  );

export const flow = () => {
  const r = rnd(77),
    c = ["#1c5d6b", "#2f8f8a", "#e9b949", "#d9512c", "#f4ead9"];
  return sheet(
    "#0f2f3a",
    each(range(230), () => {
      let x = r() * 720 - 20,
        y = r() * 210 - 5;
      const p: [number, number][] = [[x, y]];
      for (let i = 0; i < 14; i++) {
        const a = Math.sin(x / 110) * 1.1 + Math.cos(y / 55 + x / 200) * 1.2;
        x += Math.cos(a) * 9;
        y += Math.sin(a) * 9;
        p.push([x, y]);
      }
      return line(smooth(p), pick(r, c), 1 + r() * 2.2, `opacity=".85"`);
    }),
  );
};

export const strings = () =>
  sheet(
    "#efe6f1",
    each(range(41), (i) =>
      line(
        `M${n1(i * 17)} 0L${n1(680 - i * 17)} 200`,
        i % 2 ? "#6a3169" : "#e8743b",
        0.9,
      ),
    ) +
      each(range(41), (i) =>
        line(
          `M0 ${n1(i * 5)}L${n1(i * 17)} 200M680 ${n1(i * 5)}L${n1(680 - i * 17)} 200`,
          "#26478d",
          0.7,
          `opacity=".7"`,
        ),
      ),
  );

export const ribbon = () =>
  sheet(
    "#fbe9e0",
    each(range(34), (i) =>
      line(
        smooth(
          range(19).map((k) => {
            const x = k * 40 - 20;
            return [
              x,
              100 + Math.sin(x / 105) * 52 + (i - 17) * 3.4 * Math.cos(x / 130),
            ];
          }),
        ),
        at(["#c93b5b", "#e4572e", "#f0a030"], Math.floor(i / 12)),
        1.7,
      ),
    ),
  );
