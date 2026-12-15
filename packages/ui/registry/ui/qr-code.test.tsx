import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import "../../test/geometry.css"; // compiled Tailwind + token theme: real sizes and colours
import { QrCode } from "./qr-code";
const extentOf = (svg: SVGSVGElement) =>
  Number(svg.getAttribute("viewBox")!.split(" ")[2]);

test("an empty or unencodable value draws the empty tile and keeps its name; never throws", async () => {
  const screen = await render(
    <>
      <QrCode value="" label="Nothing yet" />
      <QrCode value={"x".repeat(5000)} label="Too long" />
    </>,
  );
  const [empty, tooLong] = Array.from(
    screen.container.querySelectorAll<SVGSVGElement>(
      'svg[data-slot="qr-code"]',
    ),
  );
  for (const svg of [empty!, tooLong!]) {
    expect(svg.dataset.state).toBe("invalid");
    expect(svg.querySelector("path")).toBeNull();
    expect(extentOf(svg)).toBe(21 + 8);
  }
  await expect
    .element(screen.getByRole("img", { name: "Too long" }))
    .toBeInTheDocument();
});
