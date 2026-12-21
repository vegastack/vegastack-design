// The shipped rules: the page's animation and the frame that stays still.
import baseCss from "../../../design-tokens/src/base.css?inline";
import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { Shell } from "./shell";

/*
 * The page content animates on a route change and on nothing else (0.45.2). In 0.45.0 the wrapper
 * was `<ViewTransition default="vs-page">`, and `default` fires for every React transition that
 * changes the page: a refresh, a revalidation, a Suspense reveal. Each faded the page to nothing
 * and slid it back in.
 */

/** The page animations each view transition started, one entry per transition. */
let started: string[][] = [];
/** What animated on the root snapshot or the frame's own layers. */
let frame: string[] = [];
const original = document.startViewTransition;
let style: HTMLStyleElement;

beforeEach(() => {
  started = [];
  frame = [];
  style = document.createElement("style");
  style.textContent = `:root { --duration-page: 120ms; --duration-quick-exit: 60ms; --page-lift: 4px; --motion-ease-standard: ease; --motion-ease-exit: ease }\n${baseCss.slice(baseCss.indexOf("::view-transition {"), baseCss.indexOf("}", baseCss.indexOf("@keyframes vs-page-out")) + 3)}`;
  document.head.append(style);
  document.startViewTransition = function (this: Document, arg: never) {
    const transition = original.call(document, arg);
    const names: string[] = [];
    started.push(names);
    transition.ready
      .then(() => {
        for (const a of document.getAnimations()) {
          const layer = (a.effect as KeyframeEffect).pseudoElement ?? "";
          if (/^::view-transition.*\((root|vs-frame)/.test(layer))
            frame.push(layer);
          if ((a as CSSAnimation).animationName?.startsWith("vs-page"))
            names.push((a as CSSAnimation).animationName);
        }
      })
      .catch(() => {});
    return transition;
  } as typeof document.startViewTransition;
});

afterEach(() => {
  document.startViewTransition = original;
  style.remove();
});

const pageAnimations = () => started.flat();
const idle = (ms = 400) => new Promise((r) => setTimeout(r, ms));

let navigate: (route: string) => void;
let navigateToSkeleton: (route: string) => void;
let refresh: () => void;
let reveal: () => void;
let loadTasks: () => void;

function Late({ wait }: { wait: Promise<string> | null }) {
  return <p>{wait ? React.use(wait) : "No data yet"}</p>;
}

function App() {
  const [route, setRoute] = React.useState("/tasks");
  const [version, setVersion] = React.useState(1);
  const [wait, setWait] = React.useState<Promise<string> | null>(null);
  const [pageData, setPageData] = React.useState<Promise<string> | null>(null);
  navigate = (next) => React.startTransition(() => setRoute(next));
  navigateToSkeleton = (next) =>
    React.startTransition(() => {
      setRoute(next);
      setPageData(new Promise((r) => (loadTasks = () => r("Tasks loaded"))));
    });
  refresh = () => React.startTransition(() => setVersion((v) => v + 1));
  reveal = () =>
    setWait(new Promise((r) => setTimeout(() => r("Data is here"), 60)));
  return (
    <Shell rail={<nav>Rail</nav>} fill="parent" routeKey={route}>
      <main>
        <h1>Page {route}</h1>
        <p>Version {version}</p>
        <React.Suspense fallback={<p>Loading data</p>}>
          <Late wait={wait} />
        </React.Suspense>
        {/* Keyed by route, as a route's own loading screen is: it shows on every navigation. */}
        <React.Suspense key={route} fallback={<p>Skeleton</p>}>
          {pageData ? <Late wait={pageData} /> : null}
        </React.Suspense>
      </main>
    </Shell>
  );
}

test("a refresh changes the page without animating it", async () => {
  const screen = await render(<App />);
  refresh();
  await expect.element(screen.getByText("Version 2")).toBeVisible();
  await idle();
  // No view transition at all: not the page's, and not the root's default cross-fade.
  expect(started).toEqual([]);
});

test("a Suspense reveal changes the page without animating it", async () => {
  const screen = await render(<App />);
  reveal();
  await expect.element(screen.getByText("Data is here")).toBeVisible();
  await idle();
  // No view transition at all: not the page's, and not the root's default cross-fade.
  expect(started).toEqual([]);
});

test("a route change animates the page, and the refresh or reveal after it does not", async () => {
  const screen = await render(<App />);
  navigate("/projects");
  await expect.element(screen.getByText("Page /projects")).toBeVisible();
  await expect
    .poll(() => [...new Set(pageAnimations())].sort())
    .toEqual(["vs-page-in", "vs-page-out"]);
  await idle();
  started = [];
  refresh();
  await expect.element(screen.getByText("Version 2")).toBeVisible();
  reveal();
  await expect.element(screen.getByText("Data is here")).toBeVisible();
  await idle();
  // No view transition at all: not the page's, and not the root's default cross-fade.
  expect(started).toEqual([]);
});

test("a page that opens on its skeleton animates once; its data then just appears", async () => {
  const screen = await render(<App />);
  navigateToSkeleton("/projects");
  await expect.element(screen.getByText("Skeleton")).toBeVisible();
  await expect
    .poll(() => [...new Set(pageAnimations())].sort())
    .toEqual(["vs-page-in", "vs-page-out"]);
  await idle();
  expect(started).toHaveLength(1);
  // The rail, the column and the bars swap at once; only the page fades (0.45.2).
  expect(frame).toEqual([]);
  started = [];
  loadTasks();
  await expect.element(screen.getByText("Tasks loaded")).toBeVisible();
  await idle();
  expect(started).toEqual([]);
});

test("without a routeKey nothing animates", async () => {
  const frame = (n: number) => (
    <Shell rail={<nav>Rail</nav>} fill="parent">
      <p>Count {n}</p>
    </Shell>
  );
  let set: (n: number) => void = () => {};
  function Counter() {
    const [n, setN] = React.useState(1);
    set = (next) => React.startTransition(() => setN(next));
    return frame(n);
  }
  const screen = await render(<Counter />);
  set(2);
  await expect.element(screen.getByText("Count 2")).toBeVisible();
  await idle();
  // No view transition at all: not the page's, and not the root's default cross-fade.
  expect(started).toEqual([]);
});
