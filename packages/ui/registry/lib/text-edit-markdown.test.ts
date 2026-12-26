import { describe, expect, test } from "vitest";
import { Editor } from "@tiptap/core";
import { checkCase, corpusCases } from "../../test/vegastack-markdown-corpus";
import { DEFAULT_LIVE_BLOCK_KINDS } from "./text-edit-grammar";
import {
  VegaStackMarkdown,
  createMarkdownManager,
  docToMarkdown,
  docToPlainMarkdown,
  docToText,
  markdownToDoc,
  normalizeMarkdown,
} from "./text-edit-markdown";
import {
  blockId,
  textEditExtensions,
  textEditSchema,
} from "./text-edit-schema";

// The corpus in a browser — a `window` and a `DOMParser` present, which is exactly where Tiptap's
// own Markdown manager reads HTML differently from a server. `tooling/test/vegastack-markdown.test.mjs`
// runs the same cases in Node against the same expected output.
describe("VegaStack Markdown round trip (browser, DOM present)", () => {
  test("runs with a DOM", () => {
    expect(typeof window.DOMParser).toBe("function");
  });

  for (const each of corpusCases())
    test(each.name, () => {
      expect(checkCase(each)).toEqual([]);
    });
});

test("markdownToDoc: an empty source is one empty paragraph, and blocks get ids Markdown never carries", () => {
  const empty = markdownToDoc("", { blockId: () => "p1" });
  expect(empty.toJSON()).toEqual({
    type: "doc",
    // `ychange` is always null in a document (its schema refuses a version diff's markings).
    content: [{ type: "paragraph", attrs: { blockId: "p1", ychange: null } }],
  });
  let next = 0;
  const doc = markdownToDoc(
    "# A\n\n<details><summary>T</summary>\n\nb\n\n</details>",
    {
      blockId: () => `id-${++next}`,
    },
  );
  // Document order: the heading, the toggle, then the toggle's paragraph.
  expect(doc.child(0).attrs.blockId).toBe("id-1");
  expect(doc.child(1).attrs.blockId).toBe("id-2");
  expect(doc.child(1).child(1).attrs.blockId).toBe("id-3");
  expect(blockId()).toMatch(/^[a-z2-7]{8}$/);
  // Ids live in the document only: Markdown never carries them.
  expect(docToMarkdown(doc)).not.toContain("id-");
});

test("docToText reads the anchor text: blocks on lines, a mention as @label", () => {
  expect(docToText(markdownToDoc("# A\n\nHi [@Asha](mention://user/u1)"))).toBe(
    "A\nHi @Asha",
  );
});

test("normalizeMarkdown is what any writer's Markdown becomes once stored", () => {
  expect(normalizeMarkdown("* one\n* two\n\n\n\nText  ")).toBe(
    "- one\n- two\n\nText",
  );
});

test("a link inside a link's label is its words, never a link of its own", () => {
  const evil = "[x](https://evil.example)";
  expect(normalizeMarkdown(`[a **${evil}** \`b\`](https://real.example)`)).toBe(
    "[a **x** `b`](https://real.example)",
  );
  // A name written into a mention without its escapes is no mention, and no way out either.
  for (const label of [evil, `@${evil}`, "<https://evil.example>"])
    expect(
      JSON.stringify(markdownToDoc(`[${label}](mention://user/u1)`).toJSON()),
    ).not.toContain('"href":"https://evil.example');
});

test("a link around a mention becomes text, and the link beside the mention keeps its address", () => {
  const once = normalizeMarkdown(
    "[see [docs](https://docs.example) by [@Ann](mention://user/u1)](https://real.example)",
  );
  expect(once).toContain("[docs](https://docs.example)");
  expect(once).toContain("[@Ann](mention://user/u1)");
  expect(once).toContain("https://real.example");
  // Read again, the outer address is a bare URL, so a link of its own; nothing moves after that.
  const twice = normalizeMarkdown(once);
  expect(twice).toContain("[docs](https://docs.example)");
  expect(normalizeMarkdown(twice)).toBe(twice);
});

test("a restricted mention with a bare bracket in its label never keeps its stored name", () => {
  const read = markdownToDoc(
    "[@Board [secret] plan](mention://page/restricted:p9)",
  );
  expect(JSON.stringify(read.toJSON())).not.toContain("ecret");
  expect(docToMarkdown(read)).toBe(
    "[@Restricted item](mention://page/restricted:p9)",
  );
});

test("a restricted link in another link's label stays restricted, however it is written", () => {
  for (const inner of ["[Board plan]", "[@Board [plan]]", "[**Board** plan]"]) {
    const read = markdownToDoc(
      `[see ${inner}(mention://page/restricted:p9) now](https://real.example)`,
    );
    expect(JSON.stringify(read.toJSON())).not.toContain("Board");
    expect(docToMarkdown(read)).toContain(
      "see [@Restricted item](mention://page/restricted:p9) now",
    );
  }
});

test("each manager has its own marked: building one leaves the global instance untouched", async () => {
  const { marked } = await import("marked");
  const before = marked.defaults.extensions;
  createMarkdownManager();
  createMarkdownManager();
  expect(marked.defaults.extensions).toBe(before);
});

test("the editor reads Markdown exactly as markdownToDoc does: initial content, a paste, setContent", () => {
  // A BOM, CR line endings and a NUL: one normalization for every path.
  const source =
    "\uFEFF# Heading\r\n\r\n- # In a list\r\n- ![x](/x.png)\u0000\r\n";
  const expected = docToMarkdown(markdownToDoc(source));
  const editor = new Editor({
    extensions: textEditExtensions({ plugins: [VegaStackMarkdown] }),
    content: source,
    contentType: "markdown",
  });
  try {
    expect(editor.getMarkdown()).toBe(expected);
    editor.commands.setContent(source, { contentType: "markdown" });
    expect(editor.getMarkdown()).toBe(expected);
    editor.commands.setContent("");
    editor.commands.insertContent(source, { contentType: "markdown" });
    expect(editor.getMarkdown()).toBe(expected);
  } finally {
    editor.destroy();
  }
});

test("the editor's Markdown is docToMarkdown, byte for byte", () => {
  const source =
    "# Plan\n\nsnake_case & R&D\\\nnext line\n\n| A |\n| --- |\n| a<br>b |";
  const editor = new Editor({
    extensions: textEditExtensions({ plugins: [VegaStackMarkdown] }),
    content: source,
    contentType: "markdown",
  });
  try {
    expect(editor.getMarkdown()).toBe(docToMarkdown(markdownToDoc(source)));
    expect(editor.schema.spec.nodes.size).toBe(
      textEditSchema().spec.nodes.size,
    );
  } finally {
    editor.destroy();
  }
});

test("docToMarkdown fills a shared document's empty record labels from `labels`, and only those", () => {
  const doc = markdownToDoc(
    "[@](mention://page/p1) and [@Asha](mention://user/u1) and [@](mention://task/t9)",
  );
  expect(
    docToMarkdown(doc, {
      labels: (kind, id) => (kind === "page" && id === "p1" ? "Q3 plan" : null),
    }),
  ).toBe(
    "[@Q3 plan](mention://page/p1) and [@Asha](mention://user/u1) and [@](mention://task/t9)",
  );
});

test("a table's Markdown grows with its content: one long cell never pads every row", () => {
  // 1,000 short rows and one 10,000-character cell: padding each row to the widest cell wrote
  // ~10 MB for a 16 KB table.
  const rows = Array.from({ length: 1_000 }, (_, index) => `| ${index} |`);
  const source = [
    "| A |",
    "| --- |",
    `| ${"x".repeat(10_000)} |`,
    ...rows,
  ].join("\n");
  const out = normalizeMarkdown(source);
  expect(out.length).toBeLessThan(source.length * 2);
  expect(normalizeMarkdown(out)).toBe(out);
});

test("a table whose widest cell is within the cap pads exactly as it always has", () => {
  // The cap is 200 characters: stored pages keep their Markdown, and their section hashes.
  const wide = "w".repeat(150);
  expect(
    normalizeMarkdown(
      `| Name | Role | Note |\n|-|:-:|--:|\n| Ada | Eng | ${wide} |\n| Bo | PM |  |`,
    ),
  ).toBe(
    [
      `| Name | Role | ${"Note".padEnd(150)} |`,
      `| ---- | :----: | ${"-".repeat(150)}: |`,
      `| Ada  | Eng  | ${wide} |`,
      `| Bo   | PM   | ${"".padEnd(150)} |`,
    ].join("\n"),
  );
});

test("writing a code span's edge spaces never changes a character the document holds", () => {
  // Every private-use character (the stand-in's alphabet), and a run of the first one.
  let all = "";
  for (let code = 0xe000; code <= 0xf8ff; code++)
    all += String.fromCharCode(code);
  const first = String.fromCharCode(0xe000);
  const tail = `${all.slice(0, 2)}${first}${first}`;
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: all },
          { type: "text", text: " a ", marks: [{ type: "code" }] },
          { type: "text", text: tail },
        ],
      },
    ],
  };
  // The code span's spaces held (one more each side), every other character as it was.
  expect(docToMarkdown(doc)).toBe(`${all}\`  a  \`${tail}`);
});

test("nested emphasis and link text never cost the paragraph's indexes: parsing stays linear", () => {
  // Quadratic work costs 100× for 10× the text, linear ~10×. Two things kept this ratio stable:
  // - Sizes: 1k and 10k units. Past ~20k links in one paragraph, marked's own lexer goes
  //   superlinear (it re-masks the whole source per link), and that third-party cost, which
  //   varies with the machine's memory speed, swamped the ratio on CI (58 at 3k→30k).
  // - Estimator: each size's median of 5, the sizes interleaved so a busy moment hits both, and
  //   the small source parsed 10× per sample so one sample is never a few milliseconds of jitter.
  const median = (xs: number[]) =>
    [...xs].sort((a, b) => a - b)[xs.length >> 1]!;
  const sample = (source: string, reps: number) => {
    const started = performance.now();
    for (let rep = 0; rep < reps; rep++) markdownToDoc(source);
    return (performance.now() - started) / reps;
  };
  for (const unit of ["**a _b_ c** ", "[a](b) "]) {
    const small = unit.repeat(1_000);
    const large = unit.repeat(10_000);
    sample(small, 2);
    const smalls: number[] = [];
    const larges: number[] = [];
    for (let run = 0; run < 5; run++) {
      smalls.push(sample(small, 10));
      larges.push(sample(large, 1));
    }
    expect(median(larges), unit).toBeLessThan(6_000);
    expect(median(larges) / median(smalls), unit).toBeLessThan(50);
  }
}, 120_000);

test("emphasis inside emphasis parses: the inner mark is dropped, never the text", () => {
  const doc = markdownToDoc("*a _b_ c* and **x __y__ z**");
  expect(docToText(doc)).toBe("a b c and x y z");
  expect(docToMarkdown(doc)).toBe("*a b c* and **x y z**"); // An image lifted out of such a paragraph too.
  expect(() => markdownToDoc("*a _b_ ![x](/x) c*")).not.toThrow();
});

test("a paragraph's indexes never answer for another that looks alike", () => {
  // Two paragraphs differing in one place the old sampled cache never looked at.
  const a = `*a ${"x".repeat(397)}`;
  const b = `${a.slice(0, 100)}*${a.slice(101)}`;
  const alone = docToMarkdown(markdownToDoc(b));
  expect(docToMarkdown(markdownToDoc(`${a}\n\n${b}`)).split("\n\n")[1]).toBe(
    alone,
  );
  expect(
    markdownToDoc(b)
      .toJSON()
      .content[0].content.some(
        (node: { marks?: unknown[] }) => node.marks?.length,
      ),
  ).toBe(true);
});

const TABLE_KINDS = [
  ...DEFAULT_LIVE_BLOCK_KINDS,
  {
    name: "table",
    rowKind: "row",
    label: "Table view",
    empty: "No rows match",
  },
];

test("a host's live block names survive the server's read and write; others stay text", () => {
  const table = ':::table{id="b1" view="v1"}\n:::';
  expect(normalizeMarkdown(table, { liveBlockKinds: TABLE_KINDS })).toBe(table);
  expect(
    markdownToDoc(table, { liveBlockKinds: TABLE_KINDS }).firstChild?.attrs
      .kind,
  ).toBe("table");
  expect(normalizeMarkdown(table)).toBe(`\\${table.split("\n")[0]}\n:::`);
  const tasks =
    ':::tasks{id="a" v="1"}\n- [ ] [@A](mention://task/t1) — To do\n:::';
  expect(normalizeMarkdown(tasks)).toBe(tasks);
  expect(markdownToDoc(tasks).firstChild?.attrs.kind).toBeNull();
});

test("a bookmark line round-trips, and only an http(s) link titled bookmark is one", () => {
  const md =
    'Before\n\n[https://example.com/a](https://example.com/a "bookmark")\n\nAfter';
  const doc = markdownToDoc(md);
  expect(doc.child(1).type.name).toBe("bookmark");
  expect(doc.child(1).attrs.url).toBe("https://example.com/a");
  expect(docToMarkdown(doc)).toBe(md);
  // Another title, a non-web address, or text beside it: a link.
  for (const other of [
    '[https://example.com/a](https://example.com/a "Example")',
    '[x](mailto:a@b.c "bookmark")',
    'See [https://example.com/a](https://example.com/a "bookmark") here',
  ])
    expect(markdownToDoc(other).child(0).type.name).toBe("paragraph");
});

test("a bookmark's address round-trips whatever Markdown it holds; a titled link with words stays a link", () => {
  for (const url of [
    "https://example.com/a*b*c",
    "https://example.com/~x~/_y_",
    "https://example.com/q?a=1&b=[2]",
    "https://example.com/`code`",
  ]) {
    const doc = markdownToDoc(
      docToMarkdown(
        textEditSchema().nodeFromJSON({
          type: "doc",
          content: [{ type: "bookmark", attrs: { url } }],
        }),
      ),
    );
    expect(doc.child(0).type.name).toBe("bookmark");
    expect(doc.child(0).attrs.url).toBe(url);
  }
  const titled = markdownToDoc(
    '[Saved title](https://example.com "bookmark")',
  ).child(0);
  expect(titled.type.name).toBe("paragraph");
  expect(titled.textContent).toBe("Saved title");
});

describe("app embeds (the host app's recordings)", () => {
  const URL =
    "https://app.vegastack.com/recordings/0b0e5e2a-7c1d-4f3e-9a8b-1c2d3e4f5a6b";
  const HOSTS = ["app.vegastack.com"];
  const SOURCE = `Before\n\n${URL}\n\nAfter`;

  test("a lone recording link is an app embed only with the host's hosts, and writes back as the same line", () => {
    const embedded = markdownToDoc(SOURCE, { appEmbedHosts: HOSTS });
    expect(embedded.child(1).type.name).toBe("embed");
    expect(embedded.child(1).attrs).toMatchObject({
      provider: "app",
      url: URL,
    });
    expect(docToMarkdown(embedded)).toBe(SOURCE);

    // Without hosts (a server that names none) it stays a link, written as one; that line is an
    // app embed again wherever the hosts are named — nothing is lost either way.
    const plain = markdownToDoc(SOURCE);
    expect(plain.child(1).type.name).toBe("paragraph");
    const written = docToMarkdown(plain);
    expect(written).toBe(`Before\n\n[${URL}](${URL})\n\nAfter`);
    expect(
      markdownToDoc(written, { appEmbedHosts: HOSTS }).child(1).attrs,
    ).toMatchObject({ provider: "app", url: URL });

    // Another path on the host is never an embed.
    const meetings = URL.replace("/recordings/", "/meetings/");
    expect(
      markdownToDoc(meetings, { appEmbedHosts: HOSTS }).child(0).type.name,
    ).toBe("paragraph");
  });

  test("the editor given appEmbedHosts reads the line as an app embed and writes it back unchanged", () => {
    const editor = new Editor({
      extensions: textEditExtensions({
        appEmbedHosts: () => HOSTS,
        plugins: [VegaStackMarkdown],
      }),
      content: SOURCE,
      contentType: "markdown",
    });
    expect(editor.state.doc.child(1).attrs.provider).toBe("app");
    expect(editor.getMarkdown()).toBe(SOURCE);
    editor.destroy();
  });

  test("HTML's embed wrapper takes its provider from the URL it validated, never from the markup", () => {
    const editor = new Editor({
      extensions: textEditExtensions({ appEmbedHosts: () => HOSTS }),
      content: `<div data-type="embed" data-provider="youtube"><a href="${URL}">${URL}</a></div>`,
    });
    expect(editor.state.doc.child(0).attrs).toMatchObject({
      provider: "app",
      url: URL,
    });
    editor.destroy();
  });
});

test("a merged cell keeps its place: what stands beside or under it stays in its column, and reads back the same", () => {
  const cell = (words: string, attrs = {}, type = "tableCell") => ({
    type,
    attrs,
    content: [{ type: "paragraph", content: [{ type: "text", text: words }] }],
  });
  const table = (...rows: ReturnType<typeof cell>[][]) => ({
    type: "doc",
    content: [
      {
        type: "table",
        content: rows.map((content) => ({ type: "tableRow", content })),
      },
    ],
  });
  const head = ["A", "B", "C"].map((words) => cell(words, {}, "tableHeader"));
  const cases = [
    [
      table(
        head,
        [cell("r", { rowspan: 2 }), cell("wide", { colspan: 2 })],
        [cell("x"), cell("y")],
      ),
      "| A   | B    | C   |\n| --- | ---- | --- |\n| r   | wide |     |\n|     | x    | y   |",
    ],
    // Over rows and columns at once, and a row that is covered whole.
    [
      table(
        head,
        [cell("big", { rowspan: 2, colspan: 2 }), cell("1")],
        [cell("2")],
        [cell("all", { rowspan: 2, colspan: 3 })],
        [],
        [cell("3"), cell("4"), cell("5")],
      ),
      "| A   | B   | C   |\n| --- | --- | --- |\n| big |     | 1   |\n|     |     | 2   |\n| all |     |     |\n|     |     |     |\n| 3   | 4   | 5   |",
    ],
  ] as const;
  for (const [doc, written] of cases) {
    expect(docToMarkdown(doc)).toBe(written);
    expect(normalizeMarkdown(written)).toBe(written);
  }
});

test("for a plain text box a document keeps its signs and link addresses, and nothing is escaped", () => {
  const plain = (markdown: string) =>
    docToPlainMarkdown(markdownToDoc(markdown));
  const lists =
    "- one\n  - inner\n- [link words](https://example.com/a)\n\n3. three\n\n- [x] done\n- [ ] open";
  expect(plain(lists)).toBe(lists);
  // Typed signs as typed, a highlight as its words, a line break as one, an address once.
  expect(plain("2 \\* 3 \\*, ==now=={green}\\\nand \\`x\\`")).toBe(
    "2 * 3 *, now\nand `x`",
  );
  expect(plain("\\# not a title")).toBe("# not a title");
  expect(
    plain("Ask [@Page owner](mention://user/u1) at <https://a.example/b>"),
  ).toBe("Ask @Page owner at https://a.example/b");
  // The text a page is stored as is not touched by it.
  expect(normalizeMarkdown("\\# a ==b=={green}")).toBe("\\# a ==b=={green}");
});
