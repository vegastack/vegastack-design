// @vegastack cover@0.205.10 sha256-iaujHLiUvlcXgbA+3lv8KLjTV4qcxkasGWwk3I6BJ88=

import {
  H,
  W,
  arch,
  circ,
  each,
  g,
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
} from "@/components/ui/cover-art/kit";

export const dusk = () => {
  const [d, u] = lin(["#28305e", "#8a5b86", "#f0a27c"]);
  const r = rnd(31);
  return sheet(
    u,
    each(
      [
        ["#4a4677", 62, 50],
        ["#2a2c56", 44, 34],
      ],
      ([c, w, b], k) =>
        each(range(18), (i) => {
          const x = i * (w - 4) - 12,
            h = b + 30 + r() * (k ? 66 : 84);
          return (
            rect(x, H - h, w - 8, h, c) +
            (k
              ? each(range(Math.floor(h / 13)), (q) =>
                  each(range(3), (p) =>
                    r() > 0.5
                      ? rect(
                          x + 6 + p * 10,
                          H - h + 8 + q * 13,
                          5,
                          7,
                          r() > 0.25 ? "#ffd98c" : "#8a7aa8",
                        )
                      : "",
                  ),
                )
              : r() > 0.6
                ? rect(x + w / 2 - 6, H - h - 18, 2, 18, c)
                : "")
          );
        }),
    ),
    { defs: d, grain: 0.16 },
  );
};

export const piazza = () =>
  sheet(
    "#7fb3b0",
    rect(0, 138, W, 62, "#e8b45c") +
      rect(0, 40, 420, 98, "#f1dcb7") +
      rect(0, 34, 428, 8, "#d8bd90") +
      each(
        range(6),
        (i) =>
          arch(20 + i * 68, 42, 78, "#7a4b34", 138) +
          arch(32 + i * 68, 30, 72, "#532f25", 138),
      ) +
      path("M0 138L420 138L560 200H0Z", "#b97a38", `opacity=".75"`) +
      rect(560, 74, 26, 64, "#c8553d") +
      path("M555 74L573 48L591 74Z", "#8d3527") +
      path("M560 138H586L668 200H606Z", "#b97a38", `opacity=".75"`) +
      circ(486, 129, 4, "#3a2a24") +
      rect(483, 133, 6, 14, "#3a2a24", 2) +
      path("M483 147H489L520 168H512Z", "#8f5a2a"),
  );

export const bridge = () => {
  const [d, u] = lin(["#cfe3ec", "#f5e6d5"]);
  const top = (x: number) =>
    48 + 66 * Math.pow((((x + 20) % 360) - 180) / 180, 2) * -1 + 66;
  return sheet(
    u,
    hill((x) => 128 + 8 * Math.sin(x / 80), "#a9c6cf") +
      rect(0, 158, W, 42, "#5e94a6") +
      rect(0, 128, W, 8, "#c8442e") +
      each(
        [160, 520],
        (x) =>
          rect(x - 8, 26, 6, 146, "#c8442e") +
          rect(x + 6, 26, 6, 146, "#c8442e") +
          each([44, 72, 100], (y) => rect(x - 8, y, 20, 5, "#c8442e")),
      ) +
      line(
        "M-20 96Q70 128 162 28Q340 226 522 28Q610 128 700 96",
        "#a8331f",
        3,
      ) +
      each(range(45), (i) => {
        const x = i * 16;
        const t = x < 162 ? 0 : x < 522 ? (x - 162) / 360 : 2;
        if (t === 0 || t === 2) return "";
        const y = 28 * (1 - t) ** 2 + 2 * t * (1 - t) * 226 + 28 * t * t;
        return line(`M${x} ${n1(y)}V128`, "#c8442e", 1);
      }) +
      each(range(9), (i) =>
        rect(
          30 + i * 74,
          168 + (i % 3) * 9,
          40,
          1.6,
          "#dcebef",
          1,
          `opacity=".7"`,
        ),
      ),
    { defs: d, grain: 0.12 },
  );
};

export const roofs = () => {
  const r = rnd(8),
    c = ["#c8553d", "#dd8a5b", "#a83f36", "#e9b07a", "#7c4a48"],
    w = ["#f7ead4", "#f0d9b9", "#e4c5a0"];
  return sheet(
    "#a9cbd3",
    each(range(3), (k) =>
      each(range(12), (i) => {
        const x = i * 66 - 30 + k * 22,
          y = 58 + k * 44 + r() * 18,
          a = pick(r, c);
        return (
          rect(x + 5, y + 24, 58, 140, pick(r, w)) +
          path(`M${x} ${y + 26}L${x + 34} ${y}L${x + 68} ${y + 26}Z`, a) +
          rect(x + 46, y - 2, 8, 18, "#7c4a48") +
          rect(x + 18, y + 34, 9, 13, "#5a4a52") +
          rect(x + 40, y + 34, 9, 13, r() > 0.5 ? "#ffd98c" : "#5a4a52")
        );
      }),
    ),
  );
};

export const site = () => {
  const [d, u] = lin(["#f8e7c8", "#f3c88f"]);
  const k = "#27384c";
  const crane = (x: number, h: number, l: number, s = 1) =>
    g(
      `translate(${x} 200) scale(${s} 1)`,
      rect(-4, -h, 8, h, "none", 0, `stroke="${k}" stroke-width="2.4"`) +
        each(range(Math.floor(h / 10)), (i) =>
          line(
            `M${i % 2 ? -4 : 4} ${-i * 10}L${i % 2 ? 4 : -4} ${-i * 10 - 10}`,
            k,
            1.4,
          ),
        ) +
        line(
          `M-46 ${-h}H${l}M0 ${-h - 22}L${l * 0.8} ${-h}M0 ${-h - 22}L-42 ${-h}M0 ${-h - 22}V${-h}M${l * 0.66} ${-h}V${-h + 40}`,
          k,
          2.4,
        ) +
        rect(-46, -h, 16, 14, k) +
        rect(l * 0.66 - 9, -h + 40, 18, 9, "#d9512c"),
    );
  return sheet(
    u,
    circ(330, 78, 40, "#fdf5e1") +
      each(
        range(4),
        (f) =>
          rect(230, 164 - f * 28, 178, 4, k) +
          each(range(6), (i) =>
            rect(234 + i * 33.4, 168 - f * 28, 3.5, f ? 24 : 32, k),
          ),
      ) +
      rect(230, 80, 88, 56, "#7ea3b0", 0, `opacity=".55"`) +
      crane(150, 150, 150) +
      crane(560, 118, 120, -1) +
      rect(0, 194, W, 6, k),
    { defs: d, grain: 0.16 },
  );
};

export const shops = () =>
  sheet(
    "#f1e4d3",
    each(
      [
        ["#2f5d50", "#e9b949"],
        ["#c8553d", "#f7ead4"],
        ["#2b4a74", "#f2a88d"],
        ["#e0a030", "#24463f"],
        ["#8a4f7d", "#f7ead4"],
        ["#3e7c86", "#f0c56a"],
      ],
      ([c, a], i) => {
        const x = 10 + i * 112;
        return (
          rect(x, 40, 104, 160, c) +
          rect(x - 2, 34, 108, 8, a) +
          each(
            range(3),
            (k) =>
              rect(x + 12 + k * 30, 54, 20, 28, "#fff5df", 2) +
              rect(x + 21 + k * 30, 54, 2, 28, c),
          ) +
          each(range(8), (k) =>
            path(
              `M${x + k * 13} 96H${x + k * 13 + 13}V112A6.5 6.5 0 0 1 ${x + k * 13} 112Z`,
              k % 2 ? "#fff9ec" : a,
            ),
          ) +
          rect(x + 10, 126, 52, 50, "#fff5df", 2) +
          rect(x + 70, 126, 24, 74, a) +
          circ(x + 24, 168, 7, c) +
          circ(x + 42, 165, 10, a)
        );
      },
    ) + rect(0, 194, W, 6, "#5a4a42"),
  );
