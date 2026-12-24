// Real layout: the phone drawer's detents are measured from the compiled CSS.
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";
import {
  FileViewer,
  parseCsv,
  readFileHead,
  type FileViewerItem,
  type FileViewerProps,
  type FileViewerRailTab,
} from "./file-viewer";
import { formatJson } from "./file-viewer-code";
import { formatBytes } from "../lib/file-kind";

// mammoth is replaced by a spy, so a test can see WHEN the viewer loads it (only once a .docx
// opens) and feed it HTML with a script in it. SheetJS runs for real.
const mammoth = vi.hoisted(() => ({
  convertToHtml: vi.fn(async () => ({
    value: "<h2>Scope</h2><script>alert(1)</script><p>Tiles and grout.</p>",
    messages: [],
  })),
}));
vi.mock("mammoth", () => ({ ...mammoth, default: mammoth }));

// Present asks for a real full screen, which belongs to the browser's window: left on, the next test
// file can't size its page. Here it only has to be asked for.
beforeEach(() => {
  const ask = vi
    .spyOn(Element.prototype, "requestFullscreen")
    .mockResolvedValue();
  onTestFinished(() => ask.mockRestore());
});

const PIXEL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="gray"/></svg>',
  );

const ITEMS: FileViewerItem[] = [
  {
    id: "a",
    name: "kitchen.jpg",
    contentType: "image/svg+xml",
    src: PIXEL,
    thumb: { src: PIXEL, blur: PIXEL },
    downloadHref: "/download/a",
  },
  {
    id: "b",
    name: "spec-sheet.docx",
    contentType: "application/msword",
    size: 2_516_582,
    downloadHref: "/download/b",
  },
];

function Harness({ initial = null }: { initial?: number | null }) {
  const [index, setIndex] = React.useState<number | null>(initial);
  return (
    <>
      <button type="button" onClick={() => setIndex(0)}>
        Open gallery
      </button>
      <FileViewer
        items={ITEMS}
        index={index}
        onIndexChange={setIndex}
        onOpenChange={(open) => !open && setIndex(null)}
      />
    </>
  );
}

test("arrow keys page, the file card shows the size, Escape closes and focus returns", async () => {
  const screen = await render(<Harness />);
  const opener = screen.getByRole("button", { name: "Open gallery" });
  await opener.click();
  await expect
    .element(screen.getByRole("dialog", { name: "kitchen.jpg" }))
    .toBeVisible();
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .element(screen.getByRole("dialog", { name: "spec-sheet.docx" }))
    .toBeVisible();
  await expect.element(screen.getByText("2.4 MB")).toBeVisible();
  await expect.element(screen.getByText("File 2 of 2")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector("[role=dialog]")).toBeNull();
  expect(document.activeElement).toBe(opener.element());
});

const MEDIA: FileViewerItem[] = [
  {
    id: "v",
    name: "walkthrough.mp4",
    contentType: "video/mp4",
    src: "/clip.mp4",
    downloadHref: "/download/v",
  },
  {
    id: "m",
    name: "voice-note.mp3",
    contentType: "audio/mpeg",
    src: "/note.mp3",
    size: 812_000,
    downloadHref: "/download/m",
  },
];

function MediaHarness() {
  const [index, setIndex] = React.useState<number | null>(null);
  return (
    <>
      <button type="button" onClick={() => setIndex(0)}>
        Open media
      </button>
      <FileViewer
        items={MEDIA}
        index={index}
        onIndexChange={setIndex}
        onOpenChange={(open) => !open && setIndex(null)}
      />
    </>
  );
}

test("video and audio play on the stage, and the arrows still page between them", async () => {
  const screen = await render(<MediaHarness />);
  await screen.getByRole("button", { name: "Open media" }).click();
  await expect
    .element(screen.getByRole("dialog", { name: "walkthrough.mp4" }))
    .toBeVisible();
  expect(
    document
      .querySelector('[data-slot="file-viewer"]')
      ?.getAttribute("data-kind"),
  ).toBe("video");
  await expect
    .element(
      screen.getByRole("group", { name: "walkthrough.mp4 video player" }),
    )
    .toBeInTheDocument();
  const video = document.querySelector("video")!;
  let paused = 0;
  video.pause = () => {
    paused++;
  };
  await userEvent.keyboard("{ArrowRight}");
  await expect
    .element(screen.getByRole("dialog", { name: "voice-note.mp3" }))
    .toBeVisible();
  // Paging away pauses the video it unmounts.
  expect(paused).toBeGreaterThan(0);
  expect(
    document
      .querySelector('[data-slot="file-viewer"]')
      ?.getAttribute("data-kind"),
  ).toBe("audio");
  await expect.element(screen.getByText("Audio 2 of 2")).toBeInTheDocument();
  expect(document.querySelector("audio")).not.toBeNull();
  // The audio stage names the file and its size above the dock, with mute on it (the volume
  // level joins it from `sm`; this viewport is narrower).
  const header = document.querySelector(
    '[data-slot="file-viewer-audio-header"]',
  )!;
  expect(header.textContent).toContain("voice-note.mp3");
  expect(header.textContent).toContain(formatBytes(812_000));
  await expect
    .element(screen.getByRole("button", { name: "Mute voice-note.mp3" }))
    .toBeInTheDocument();
  await userEvent.keyboard("{ArrowLeft}");
  await expect
    .element(screen.getByRole("dialog", { name: "walkthrough.mp4" }))
    .toBeVisible();
});

// ── Text, CSV, Markdown, cards and loadPreview ─────────────────────────────────────────────────

/** A blob URL, which answers `Range` requests the way R2 does (206 + Content-Range). */
function served(text: string, type = "text/plain") {
  return URL.createObjectURL(new Blob([text], { type }));
}

function Viewer({
  items,
  loadPreview,
  initial = 0,
}: {
  items: FileViewerItem[];
  loadPreview?: FileViewerProps["loadPreview"];
  initial?: number;
}) {
  const [index, setIndex] = React.useState<number | null>(initial);
  return (
    <FileViewer
      items={items}
      index={index}
      onIndexChange={setIndex}
      onOpenChange={(open) => !open && setIndex(null)}
      loadPreview={loadPreview}
    />
  );
}

/**
 * ← / → page from the viewer itself. Focus it first: a component test compiles no CSS, and in a
 * combined run another file's frame can hold focus, so a bare key press may land nowhere.
 */
async function pageNext() {
  document.querySelector<HTMLElement>('[data-slot="file-viewer"]')?.focus();
  await userEvent.keyboard("{ArrowRight}");
}

const kindShown = () =>
  document
    .querySelector('[data-slot="file-viewer"]')
    ?.getAttribute("data-kind");

describe("readFileHead", () => {
  const read = async (bytes: number[]) => {
    const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)]));
    try {
      return (await readFileHead(url)).text;
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  const utf16 = (text: string, little: boolean) =>
    [...text].flatMap((char) => {
      const code = char.charCodeAt(0);
      return little ? [code & 255, code >> 8] : [code >> 8, code & 255];
    });
  test("reads a file in the encoding it was saved in", async () => {
    const text = "Größe;Café\n12;“5”";
    expect(await read([...new TextEncoder().encode(text)])).toBe(text);
    expect(await read([0xff, 0xfe, ...utf16(text, true)])).toBe(text);
    expect(await read([0xfe, 0xff, ...utf16(text, false)])).toBe(text);
    expect(await read(utf16(text, true))).toBe(text);
    // Windows-1252: ö ß é and the curly quotes are one byte each.
    const ansi: Record<string, number> = { "“": 0x93, "”": 0x94 };
    expect(
      await read([...text].map((char) => ansi[char] ?? char.charCodeAt(0))),
    ).toBe(text);
  });
});

test("formatting packed JSON changes white space only", () => {
  const packed =
    '{"id":12345678901234567890,"id":1.10,"s":"a: {b}, \\"c\\"","e":[],"n":[1,{"x":null}]}';
  const formatted = formatJson(packed)!;
  expect(formatted.split("\n").length).toBeGreaterThan(8);
  expect(formatted.replace(/\n */g, "").replaceAll('": ', '":')).toBe(packed);
  expect(formatJson('{"a":1}\n{"a":2}')).toBe('{\n  "a": 1\n}\n{\n  "a": 2\n}');
  expect(formatJson("{// not json\n}")).toBeNull();
  expect(formatJson('{"unfinished":')).toBeNull();
  expect(formatJson('{"unfinished":', { cut: true })).not.toBeNull();
});

describe("parseCsv", () => {
  test("reads quotes, escaped quotes, delimiters and line breaks inside quotes", () => {
    const text =
      '\ufeffname,notes,amount\r\n"Ada","said ""hi"", twice",3\r\n' +
      'Linus,"two\nlines",\n\n';
    expect(parseCsv(text)).toEqual({
      rows: [
        ["name", "notes", "amount"],
        ["Ada", 'said "hi", twice', "3"],
        ["Linus", "two\nlines", ""],
      ],
      truncated: false,
    });
  });
  test("sniffs a semicolon or tab delimiter, and takes one", () => {
    expect(parseCsv("a;b;c\n1;2;3").rows).toEqual([
      ["a", "b", "c"],
      ["1", "2", "3"],
    ]);
    expect(parseCsv("a\tb\n1\t2").rows[1]).toEqual(["1", "2"]);
    expect(parseCsv("a|b", { delimiter: "|" }).rows[0]).toEqual(["a", "b"]);
  });
  test("takes the delimiter Excel names, and a semicolon file whose numbers have commas", () => {
    expect(parseCsv("sep=|\r\na|b\r\n1;2|3").rows).toEqual([
      ["a", "b"],
      ["1;2", "3"],
    ]);
    expect(
      parseCsv("Fixture;Price\nLamp, brass;1,50\nRail;2,75").rows[1],
    ).toEqual(["Lamp, brass", "1,50"]);
  });
  test("stops at maxRows and reports that more followed", () => {
    expect(parseCsv("h\n1\n2\n3\n", { maxRows: 2 })).toEqual({
      rows: [["h"], ["1"]],
      truncated: true,
    });
    expect(parseCsv("h\n1\n", { maxRows: 2 }).truncated).toBe(false);
    // The start of a longer file, cut inside a quoted cell: half a row isn't a row.
    expect(parseCsv('h,n\n1,"a\nb', { cut: true }).rows).toEqual([["h", "n"]]);
  });
});

test("a file that did not load says why, and Try again reads it again", async () => {
  const fetchSpy = vi
    .spyOn(window, "fetch")
    .mockImplementation(async () => new Response(null, { status: 503 }));
  onTestFinished(() => fetchSpy.mockRestore());
  const screen = await render(
    <Viewer
      items={[
        {
          id: "gone",
          name: "missing.txt",
          contentType: "text/plain",
          src: "/definitely-not-here.txt",
          downloadHref: "/download/gone",
        },
      ]}
    />,
  );
  await expect.poll(kindShown).toBe("error");
  expect(
    document.querySelector('[data-slot="file-viewer-error"]')?.textContent,
  ).toMatch(/This file didn.t load.*HTTP 503/);
  await expect
    .element(screen.getByRole("link", { name: "Download", exact: true }))
    .toHaveAttribute("href", "/download/gone");
  const reads = () =>
    fetchSpy.mock.calls.filter(([url]) =>
      String(url).includes("definitely-not-here"),
    ).length;
  const before = reads();
  (
    screen.getByRole("button", { name: "Try again" }).element() as HTMLElement
  ).click();
  await expect.poll(reads).toBe(before + 1);
  await expect.poll(kindShown).toBe("error");
});

test("an unplayable video shows the card with the item's download, and refreshSrc renews first", async () => {
  const refreshSrc = vi.fn(async () => "data:video/mp4;base64,AAAA");
  const screen = await render(
    <Viewer
      items={[
        {
          id: "mov",
          name: "site.mov",
          contentType: "video/quicktime",
          src: "data:video/mp4;base64,AAAA",
          downloadHref: "/download/mov",
          refreshSrc,
        },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Can’t play this video here");
  expect(refreshSrc).toHaveBeenCalledOnce();
  const download = screen.getByRole("link", { name: "Download", exact: true });
  expect(download.element().getAttribute("href")).toBe("/download/mov");
  const video = document.querySelector("video")!;
  expect(video.autoplay).toBe(false);
  expect(video.className).toContain("object-contain");
});

test("a Word document loads mammoth only when it opens and shows its sanitised HTML", async () => {
  mammoth.convertToHtml.mockClear();
  const screen = await render(
    <Viewer
      items={[
        {
          id: "txt",
          name: "readme.txt",
          contentType: "text/plain",
          src: served("plain words"),
          downloadHref: "/d/txt",
        },
        {
          id: "docx",
          name: "scope.docx",
          contentType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          size: 1024,
          // An empty zip (its end record alone): it passes the Office caps' directory check, and
          // the mocked mammoth reads it.
          src: URL.createObjectURL(
            new Blob([
              new Uint8Array([
                0x50,
                0x4b,
                0x05,
                0x06,
                ...new Array(18).fill(0),
              ]),
            ]),
          ),
          downloadHref: "/d/docx",
        },
      ]}
    />,
  );
  await expect
    .element(screen.getByRole("region", { name: "readme.txt preview" }))
    .toHaveTextContent("plain words");
  expect(mammoth.convertToHtml).not.toHaveBeenCalled();
  await pageNext();
  await expect
    .element(screen.getByRole("heading", { name: "Scope" }))
    .toBeVisible();
  expect(mammoth.convertToHtml).toHaveBeenCalledTimes(1);
  expect(
    document.querySelector('[data-slot="file-viewer-html"] script'),
  ).toBeNull();
  await expect.poll(kindShown).toBe("html");
});

/* ── Office files from the host's viewing copy ─────────────────────────────────────────────── */

const SCHEDULE: FileViewerItem = {
  id: "schedule",
  name: "schedule.xlsx",
  contentType:
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  viewSrc: "/view/schedule",
  downloadHref: "/d/schedule",
};

/** Answers the viewing copy's addresses from a list, in turn, and records what was asked. */
function serveCopy(answers: Record<string, unknown[]>) {
  const asked: string[] = [];
  const spy = vi.spyOn(window, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input), location.href).pathname;
    asked.push(url);
    const left = answers[url];
    const next = left && left.length > 1 ? left.shift() : left?.[0];
    if (next === undefined) return new Response(null, { status: 404 });
    return typeof next === "number"
      ? new Response(null, { status: next })
      : Response.json(next);
  });
  onTestFinished(() => spy.mockRestore());
  return asked;
}

test("an Office file waits for its viewing copy, then shows it with each cell's formula", async () => {
  mockPhone(false);
  const asked = serveCopy({
    "/view/schedule": [
      { state: "preparing" },
      {
        state: "ready",
        stem: "c1",
        info: {
          v: 1,
          kind: "sheets",
          active: 0,
          hidden: 1,
          sheets: [
            {
              id: "s1",
              name: "Quote",
              tab: null,
              rows: 1,
              columns: 2,
              total: 1,
              blocks: 1,
            },
          ],
        },
      },
    ],
    "/view/schedule/c1-s1.json": [
      {
        widths: [[2, 104]],
        heights: [[1, 20]],
        merges: [],
        freeze: [0, 0],
        gridlines: true,
        rtl: false,
        styles: [{}],
        pictures: [],
      },
    ],
    "/view/schedule/c1-s1-b1.json": [
      { rows: [[0, [[1, "₹2,350.50", 1, "=A1*2"]]]], areas: [] },
    ],
  });
  await render(<Viewer items={[SCHEDULE]} />);
  const cell = page.getByRole("gridcell", { name: "₹2,350.50" });
  await expect.element(cell).toBeVisible();
  expect(asked.filter((url) => url === "/view/schedule")).toHaveLength(2);
  await cell.click();
  await expect
    .poll(() => slotOf("file-viewer-cell")?.textContent)
    .toContain("=A1*2");
  // A hidden sheet is counted and named nowhere.
  expect(slotOf("file-viewer-meta")?.textContent).toContain("1 hidden");
});

test("a number in a narrow column is whole or hashes, never the part of it that fits", async () => {
  mockPhone(false);
  const negative = "-12,345,678,901.23";
  const pen = document.createElement("canvas").getContext("2d")!;
  pen.font = `${(11 * 96) / 72}px Arial`;
  // Drawn a little wider than its room: closed up, its sign with it.
  const tight = Math.round(pen.measureText(negative).width / 1.04) + 6;
  serveCopy({
    "/view/schedule": [
      {
        state: "ready",
        stem: "c1",
        info: {
          v: 1,
          kind: "sheets",
          active: 0,
          hidden: 0,
          sheets: [
            {
              id: "s1",
              name: "Quote",
              tab: null,
              rows: 1,
              columns: 2,
              total: 1,
              blocks: 1,
            },
          ],
        },
      },
    ],
    "/view/schedule/c1-s1.json": [
      {
        widths: [
          [1, tight],
          [1, 64],
        ],
        heights: [[1, 20]],
        merges: [],
        freeze: [0, 0],
        gridlines: true,
        rtl: false,
        styles: [
          { font: "Arial", size: 11 },
          { font: "Arial", size: 11, wrap: 1 },
        ],
        pictures: [],
      },
    ],
    "/view/schedule/c1-s1-b1.json": [
      {
        rows: [
          [
            0,
            [
              [0, negative, 1],
              [1, "123,456,789.12", 1],
            ],
          ],
        ],
        areas: [
          [0, 0, 0, 0, 0],
          [1, 0, 1, 0, 1],
        ],
      },
    ],
  });
  await render(<Viewer items={[SCHEDULE]} />);
  const cell = page.getByRole("gridcell", { name: negative });
  await expect.element(cell).toBeVisible();
  const words = cell.element().querySelector("span")!.getBoundingClientRect();
  expect(words.left).toBeGreaterThanOrEqual(
    cell.element().getBoundingClientRect().left,
  );
  await expect
    .element(page.getByRole("gridcell", { name: /^#+$/ }))
    .toBeVisible();
});

test("no viewing copy here: the built-in reading takes over; a closed file never does", async () => {
  mockPhone(false);
  const asked = serveCopy({
    "/view/schedule": [{ state: "none" }],
    "/view/closed": [403],
  });
  const src = "/src/schedule.xlsx";
  const first = await render(<Viewer items={[{ ...SCHEDULE, src }]} />);
  await expect.poll(() => asked.includes(src)).toBe(true);
  await first.unmount();
  // What it leaves out (charts, layout) must not look like a broken file.
  const basic = await render(
    <Viewer
      items={[SCHEDULE]}
      loadPreview={async () => ({
        kind: "deck",
        slides: [{ title: "Sales rise" }],
      })}
    />,
  );
  await expect.element(page.getByText(/Basic preview · 1 slide/)).toBeVisible();
  await basic.unmount();
  asked.length = 0;
  await render(
    <Viewer items={[{ ...SCHEDULE, viewSrc: "/view/closed", src }]} />,
  );
  await expect.poll(kindShown).toBe("error");
  expect(asked).toEqual(["/view/closed"]);
});

/* ── Rail, header slots and page mode (W1-DS3 item 2) ──────────────────────────────────────── */

const RAIL = {
  details: (item: FileViewerItem) => <p>Type of {item.name}</p>,
  comments: <p>No comments yet</p>,
};

function mockPhone(phone: boolean) {
  const spy = vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: phone && query.includes("max-width: 767px"),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
  onTestFinished(() => spy.mockRestore());
}

const slotOf = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("rail: the header button opens a rail with a tab per slot given; tabs switch; arrows stay in the tabs", async () => {
  mockPhone(false);
  const onRailOpenChange = vi.fn();
  const screen = await render(
    <FileViewer
      items={ITEMS}
      index={0}
      onIndexChange={() => {}}
      onOpenChange={() => {}}
      rail={RAIL}
      onRailOpenChange={onRailOpenChange}
    />,
  );
  const toggle = screen.getByRole("button", { name: "Details" });
  await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
  expect(slotOf("file-viewer-rail")).toBeNull();
  (toggle.element() as HTMLElement).click();
  await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
  expect(onRailOpenChange).toHaveBeenCalledWith(true);
  const rail = screen.getByRole("complementary", { name: "File details" });
  await expect.element(rail).toBeInTheDocument();
  const tabs = Array.from(rail.element().querySelectorAll('[role="tab"]')).map(
    (t) => t.textContent,
  );
  expect(tabs).toEqual(["Details", "Comments"]);
  await expect
    .element(screen.getByText("Type of kitchen.jpg"))
    .toBeInTheDocument();

  // The tab list's own arrow keys move between tabs, never to the next file.
  (
    screen.getByRole("tab", { name: "Details" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{ArrowRight}");
  const comments = screen.getByRole("tab", { name: "Comments" });
  await expect.poll(() => document.activeElement).toBe(comments.element());
  await expect.element(screen.getByText("1 of 2")).toBeInTheDocument();
  (comments.element() as HTMLElement).click();
  await expect.element(comments).toHaveAttribute("aria-selected", "true");
  await expect.element(screen.getByText("No comments yet")).toBeInTheDocument();
});

test("rail: controlled railOpen and railTab; defaultRailTab picks the first tab", async () => {
  mockPhone(false);
  function Host() {
    const [open, setOpen] = React.useState(true);
    const [tab, setTab] = React.useState<FileViewerRailTab>("comments");
    return (
      <FileViewer
        items={ITEMS}
        index={0}
        onIndexChange={() => {}}
        onOpenChange={() => {}}
        rail={{ ...RAIL, activity: <p>Uploaded by KK</p> }}
        railOpen={open}
        onRailOpenChange={setOpen}
        railTab={tab}
        onRailTabChange={setTab}
      />
    );
  }
  const screen = await render(<Host />);
  await expect
    .element(screen.getByRole("tab", { name: "Comments" }))
    .toHaveAttribute("aria-selected", "true");
  (
    screen.getByRole("tab", { name: "Activity" }).element() as HTMLElement
  ).click();
  await expect.element(screen.getByText("Uploaded by KK")).toBeInTheDocument();
  (
    screen.getByRole("button", { name: "Details" }).element() as HTMLElement
  ).click();
  await expect.poll(() => slotOf("file-viewer-rail")).toBeNull();
});

test("page mode: the same viewer in place — a heading, no dialog and no Close; arrows still page", async () => {
  mockPhone(false);
  function Page() {
    const [index, setIndex] = React.useState(0);
    return (
      <FileViewer
        mode="page"
        items={ITEMS}
        index={index}
        onIndexChange={setIndex}
        rail={RAIL}
        defaultRailOpen
      />
    );
  }
  const screen = await render(<Page />);
  await expect
    .element(screen.getByRole("heading", { level: 1, name: "kitchen.jpg" }))
    .toBeInTheDocument();
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(slotOf("file-viewer")?.getAttribute("data-mode")).toBe("page");
  expect(screen.container.querySelector('[aria-label="Close"]')).toBeNull();
  // A page's rail can start open.
  await expect
    .element(screen.getByRole("complementary", { name: "File details" }))
    .toBeInTheDocument();
  (
    screen.getByRole("button", { name: "Next file" }).element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("heading", { level: 1, name: "spec-sheet.docx" }))
    .toBeInTheDocument();
  // At the last file Next is off and keeps focus, so the keys still work.
  await userEvent.keyboard("{ArrowLeft}");
  await expect
    .element(screen.getByRole("heading", { level: 1, name: "kitchen.jpg" }))
    .toBeInTheDocument();
});

test("Find in a long file on a phone: the first match is in view", async () => {
  mockPhone(true);
  // Over 5,000 lines: only those near the view are built, and some wrap, so the lines built above
  // the match on arrival are taller than they were guessed to be.
  const code = Array.from(
    { length: 900 },
    (_, i) =>
      `export function fade${i}(level: number, name = "scene ${i}") {\n  /* steps\n     held */\n  return level * ${i} + name.length;\n}\n`,
  ).join("\n");
  const src = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
  onTestFinished(() => URL.revokeObjectURL(src));
  await render(
    <div style={{ width: 390, height: 600 }}>
      <FileViewer
        mode="page"
        items={[
          {
            id: "code",
            name: "theme.ts",
            contentType: "text/plain",
            src,
            downloadHref: "/download/code",
          },
        ]}
        index={0}
        onIndexChange={() => {}}
      />
    </div>,
  );
  await vi.waitFor(() =>
    expect(document.querySelector("[data-line='1']")).not.toBeNull(),
  );
  await page.getByRole("button", { name: "Find" }).click();
  await userEvent.keyboard('"scene 700"');
  // Past the time the lines around it take to settle.
  await new Promise((done) => setTimeout(done, 1_500));
  const line = document.querySelector("[data-line='4201']")!;
  const view = slotOf("file-viewer")!.getBoundingClientRect();
  const row = line.getBoundingClientRect();
  expect(row.top).toBeGreaterThan(view.top);
  expect(row.bottom).toBeLessThan(view.bottom);
});

test("rail on a phone, controlled: railOpen opens the sheet outright and dismissing asks to close", async () => {
  mockPhone(true);
  const onRailOpenChange = vi.fn();
  const screen = await render(
    <FileViewer
      items={ITEMS}
      index={0}
      onIndexChange={() => {}}
      onOpenChange={() => {}}
      rail={RAIL}
      railOpen
      onRailOpenChange={onRailOpenChange}
    />,
  );
  await expect
    .element(screen.getByRole("dialog", { name: "File details" }))
    .toBeInTheDocument();
  const sheet = slotOf("file-viewer-rail-sheet")!;
  (
    sheet.querySelector(
      '[data-slot="drawer-dismiss"], button[aria-label="Close"]',
    ) as HTMLElement | null
  )?.click();
  await expect.poll(() => onRailOpenChange.mock.calls.at(-1)?.[0]).toBe(false);
});

const DECK: FileViewerItem = {
  id: "deck",
  name: "review.pptx",
  contentType:
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  downloadHref: "/download/deck",
};
const deckPreview: FileViewerProps["loadPreview"] = async () => ({
  kind: "deck",
  slides: [
    { title: "Cover", lines: ["Q3"] },
    { title: "Findings", lines: ["One", "Two"] },
  ],
});

test("a deck's Present: Esc ends it and focus returns to Present, in the still-open viewer", async () => {
  mockPhone(false);
  const screen = await render(
    <FileViewer
      items={[DECK]}
      index={0}
      onIndexChange={() => {}}
      onOpenChange={() => {}}
      loadPreview={deckPreview}
    />,
  );
  await expect
    .element(screen.getByRole("group", { name: "Slide 2 of 2" }))
    .toBeInTheDocument();
  // The viewer is portalled out of the render container: find its controls on the page.
  const present = page.getByRole("button", { name: "Present" });
  await present.click();
  await expect
    .element(page.getByRole("dialog", { name: "Presenting review.pptx" }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => document.querySelector('[data-slot="deck-presenter"]'))
    .toBeNull();
  await expect.poll(() => document.activeElement).toBe(present.element());
  // Ending the presentation never closes the viewer behind it.
  expect(slotOf("file-viewer")).not.toBeNull();
});

test("a deck's onPresent: a throw stays in the viewer, fresh slides are what present", async () => {
  mockPhone(false);
  let deny = true;
  await render(
    <FileViewer
      items={[DECK]}
      index={0}
      onIndexChange={() => {}}
      onOpenChange={() => {}}
      loadPreview={deckPreview}
      onPresent={async () => {
        if (deny) throw new Error("no access");
        return [{ title: "Fresh", lines: ["Re-read"] }];
      }}
    />,
  );
  const present = page.getByRole("button", { name: "Present" });
  await present.click();
  // Access went away: nothing goes full screen.
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(document.querySelector('[data-slot="deck-presenter"]')).toBeNull();
  deny = false;
  await present.click();
  await expect
    .element(page.getByRole("dialog", { name: "Presenting review.pptx" }))
    .toBeVisible();
  expect(
    document.querySelector('[data-slot="deck-presenter"]')?.textContent,
  ).toContain("Fresh");
});

/** A real pointer drag of `target`'s middle to a point at `y` (a fixed sentinel strip there). */
async function dragTo(target: HTMLElement, y: number) {
  const strip = document.createElement("div");
  strip.dataset.testid = "drop-strip";
  strip.style.cssText = `position:fixed;left:0;width:100%;height:4px;top:${y}px;z-index:2147483647`;
  document.body.append(strip);
  try {
    await userEvent.dragAndDrop(
      page.elementLocator(target),
      page.getByTestId("drop-strip"),
      // A finger moves in steps: the drawer reads the swipe's distance and speed as it goes.
      { steps: 12 } as never,
    );
  } finally {
    strip.remove();
  }
}

test("phone drawer: opens at its first detent, drags up to the next, and down past the lowest closes", async () => {
  mockPhone(true);
  const detents: (number | string)[] = [];
  const onOpenChange = vi.fn();
  await render(
    <FileViewer
      items={ITEMS}
      index={0}
      onIndexChange={() => {}}
      onOpenChange={onOpenChange}
      phoneLayout="drawer"
      onDetentChange={(detent) => detents.push(detent)}
    />,
  );
  await expect.poll(() => slotOf("file-viewer")?.dataset.mode).toBe("drawer");
  const viewer = slotOf("file-viewer")!;
  // The grab handle: the drawer's drag surface (the header sits in its scrolling content).
  const header = viewer.querySelector<HTMLElement>(
    '[data-slot="drawer-swipe-handle"]',
  )!;
  // It opens at the first detent: not expanded.
  await expect.poll(() => viewer.hasAttribute("data-expanded")).toBe(false);
  // Its first frames sit near the top, before it has measured itself: a drag from there is too
  // short to reach the next detent. Wait until it rests at the first one.
  await expect
    .poll(() => header.getBoundingClientRect().top)
    .toBeGreaterThan(window.innerHeight * 0.3);

  await dragTo(header, 2);
  await expect.poll(() => detents.at(-1)).toBe(1);
  await expect.poll(() => viewer.hasAttribute("data-expanded")).toBe(true);

  await dragTo(header, window.innerHeight - 6);
  await expect.poll(() => onOpenChange.mock.calls.at(-1)?.[0]).toBe(false);
});
