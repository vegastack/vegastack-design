import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Skeleton } from "./skeleton";

// The browser parses server HTML before React hydrates it: a block element inside a `<p>` is moved
// out of the paragraph, and hydration fails (React #418). A Suspense fallback often sits there.
test("a skeleton in a paragraph keeps its place when the browser parses the HTML", () => {
  const box = document.createElement("div");
  box.innerHTML = renderToStaticMarkup(
    <p>
      <Skeleton className="h-4 w-48" />
    </p>,
  );
  expect(box.querySelectorAll("p")).toHaveLength(1);
  expect(box.querySelector("p > [data-slot=skeleton]")).not.toBeNull();
});
