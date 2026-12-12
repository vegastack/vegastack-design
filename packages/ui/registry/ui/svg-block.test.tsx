import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { SvgImage } from "./svg-block";

test("the SVG's text is drawn as an image from a blob URL, named by its title", async () => {
  const screen = await render(
    <SvgImage
      source={`<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><title>Floor plan</title><script>alert(1)</script><rect width="10" height="10"/></svg>`}
    />,
  );
  const img = screen.getByRole("img", { name: "Floor plan" });
  await expect.element(img).toBeInTheDocument();
  expect(img.element().getAttribute("src")).toMatch(/^blob:/);
  expect(screen.container.querySelector("script")).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("an SVG that does not decode says so", async () => {
  const screen = await render(<SvgImage source="<svg" />);
  await expect
    .element(screen.getByText("Couldn't show this image"))
    .toBeInTheDocument();
});
