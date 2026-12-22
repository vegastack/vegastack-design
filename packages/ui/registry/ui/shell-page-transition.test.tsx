import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { Shell, ShellMain, ShellTopBar, ShellTopBarTitle } from "./shell";

/*
 * The page (`ShellMain`) animates on a route change and on nothing else, and nothing but the page
 * moves (0.45.2). In 0.45.0 the wrapper was `<ViewTransition default="vs-page">`: every refresh,
 * revalidation and reveal started one, and each snapshotted the whole window.
 */

/** Every animation started on an element, by its `data-slot`. */
let started: string[] = [];
let transitions = 0;
const animate = Element.prototype.animate;
const startViewTransition = document.startViewTransition;

beforeEach(() => {
  started = [];
  transitions = 0;
  Element.prototype.animate = function (this: Element, ...args) {
    started.push(this.getAttribute("data-slot") ?? this.tagName);
    return animate.apply(this, args);
  };
  document.startViewTransition = function (this: Document, arg: never) {
    transitions++;
    return startViewTransition.call(document, arg);
  } as typeof document.startViewTransition;
});

afterEach(() => {
  Element.prototype.animate = animate;
  document.startViewTransition = startViewTransition;
});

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
      <ShellTopBar>
        <ShellTopBarTitle>Top bar</ShellTopBarTitle>
      </ShellTopBar>
      <ShellMain>
        <h1>Page {route}</h1>
        <p>Version {version}</p>
        <React.Suspense fallback={<p>Loading data</p>}>
          <Late wait={wait} />
        </React.Suspense>
        {/* Keyed by route, as a route's own loading screen is: it shows on every navigation. */}
        <React.Suspense key={route} fallback={<p>Skeleton</p>}>
          {pageData ? <Late wait={pageData} /> : null}
        </React.Suspense>
        {/* A shell inside the page: a preview. It keeps still too. */}
        <Shell rail={<nav>Inner rail</nav>} fill="parent" routeKey="inner">
          <ShellMain>Inner page</ShellMain>
        </Shell>
      </ShellMain>
    </Shell>
  );
}

test("a refresh changes the page without animating it", async () => {
  const screen = await render(<App />);
  refresh();
  await expect.element(screen.getByText("Version 2")).toBeVisible();
  await idle();
  expect(started).toEqual([]);
  expect(transitions).toBe(0);
});

test("a Suspense reveal changes the page without animating it", async () => {
  const screen = await render(<App />);
  reveal();
  await expect.element(screen.getByText("Data is here")).toBeVisible();
  await idle();
  expect(started).toEqual([]);
  expect(transitions).toBe(0);
});

test("a route change animates the page once, and nothing else in the window", async () => {
  const screen = await render(<App />);
  navigate("/projects");
  await expect.element(screen.getByText("Page /projects")).toBeVisible();
  await idle();
  expect(started).toEqual(["shell-content"]);
  expect(transitions).toBe(0);
  refresh();
  await expect.element(screen.getByText("Version 2")).toBeVisible();
  reveal();
  await expect.element(screen.getByText("Data is here")).toBeVisible();
  await idle();
  expect(started).toEqual(["shell-content"]);
});

test("a page that opens on its skeleton animates once; its data then just appears", async () => {
  const screen = await render(<App />);
  navigateToSkeleton("/projects");
  await expect.element(screen.getByText("Skeleton")).toBeVisible();
  loadTasks();
  await expect.element(screen.getByText("Tasks loaded")).toBeVisible();
  await idle();
  expect(started).toEqual(["shell-content"]);
  expect(transitions).toBe(0);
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
  expect(started).toEqual([]);
  expect(transitions).toBe(0);
});

test("the first known route never animates: an app may learn it a commit after hydrating", async () => {
  let setRoute!: (route: string | undefined) => void;
  function Frame() {
    const [route, set] = React.useState<string | undefined>(undefined);
    setRoute = (next) => React.startTransition(() => set(next));
    return (
      <Shell rail={<nav>Rail</nav>} fill="parent" routeKey={route}>
        <ShellMain>
          <h1>Page {route ?? "unknown"}</h1>
        </ShellMain>
      </Shell>
    );
  }
  const screen = await render(<Frame />);
  const go = async (route: string | undefined) => {
    setRoute(route);
    await expect
      .element(screen.getByText(`Page ${route ?? "unknown"}`))
      .toBeVisible();
    await idle();
  };
  await go("/a");
  expect(started).toEqual([]);
  // Not known for a moment is not a route change either.
  await go(undefined);
  await go("/a");
  expect(started).toEqual([]);
  await go("/b");
  expect(started).toEqual(["shell-content"]);
});
