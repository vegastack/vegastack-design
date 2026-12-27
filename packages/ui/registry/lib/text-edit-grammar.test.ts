import { expect, test } from "vitest";
import {
  HIGHLIGHT_SUFFIX_SQL,
  MENTION_KIND_PATTERN,
  highlightMarkdown,
  highlightText,
  readHighlight,
  mapMentionLinks,
  MENTION_LINK_SOURCE,
  MENTION_LINK_SQL,
  mentionLinksIn,
  replaceMentionLinks,
  codeFenceInfo,
  escapeMentionLabel,
  headingIds,
  imageMarkdown,
  isMentionKind,
  isRecordMentionKind,
  kindEntry,
  liveBlockMarkdown,
  markdownDestination,
  mediaMarkdown,
  mentionMarkdown,
  parseCodeFenceInfo,
  parseImageAlt,
  parseDirectiveAttrs,
  parseMentionLink,
  parseLiveBlockRows,
  readLiveBlock,
  DEFAULT_LIVE_BLOCK_KINDS,
  liveBlockNames,
  mentionKindNoun,
  setMentionKindNouns,
  mentionLabels,
  mentionStateLabel,
  mentionToken,
  mentionParts,
  typedFirstLine,
  typedFirstLineParts,
} from "./text-edit-grammar";

test("mentionMarkdown writes what parseMentionLink reads, escapes and all", () => {
  for (const kind of ["user", "agent", "page", "family", "sub_family2"]) {
    const md = mentionMarkdown(kind, "x1", "Plan [draft] \\ v2\nnext");
    expect(md).toBe(`[@Plan \\[draft\\] \\\\ v2 next](mention://${kind}/x1)`);
    expect(parseMentionLink(`${md} tail`)).toEqual({
      raw: md,
      kind,
      id: "x1",
      label: "Plan [draft] \\ v2 next",
      restricted: false,
    });
  }
  expect(parseMentionLink("see [@a](mention://user/1)")).toBeNull();
});

test("any well-formed kind is a mention; an uppercase, empty or one-letter kind is not", () => {
  // A kind the design system has never heard of reads and round-trips: the host names it.
  const md = "[@Linear 2](mention://subfamily/sf1)";
  expect(parseMentionLink(md)).toEqual({
    raw: md,
    kind: "subfamily",
    id: "sf1",
    label: "Linear 2",
    restricted: false,
  });
  expect(mentionMarkdown("subfamily", "sf1", "Linear 2")).toBe(md);
  expect(isMentionKind("subfamily")).toBe(true);
  for (const bad of [
    "Family",
    "",
    "a",
    "9lives",
    "sub-family",
    "x".repeat(33),
  ]) {
    expect(parseMentionLink(`[@a](mention://${bad}/1)`)).toBeNull();
    expect(isMentionKind(bad)).toBe(false);
  }
  // The SQL pattern has the same groups: label (escapes kept), kind, id.
  for (const link of [
    "[@Alice](mention://subfamily/s1)",
    "[@Q3 \\[draft\\]](mention://page/p1)",
  ]) {
    const js = new RegExp(`^${MENTION_LINK_SOURCE}$`).exec(link)!;
    const sql = new RegExp(`^${MENTION_LINK_SQL}$`).exec(link)!;
    expect(sql.slice(1)).toEqual(js.slice(1));
  }
  // The pattern is the one a database CHECK and `MENTION_LINK_SQL` use.
  expect(MENTION_KIND_PATTERN).toBe("[a-z][a-z0-9_]{1,31}");
});

test("MENTION_LINK_SOURCE scans a whole text", () => {
  const found = [
    ..."[@A](mention://user/u1) and [@B](mention://page/p1)".matchAll(
      new RegExp(MENTION_LINK_SOURCE, "g"),
    ),
  ].map((match) => match[3]);
  expect(found).toEqual(["u1", "p1"]);
  expect(escapeMentionLabel("a[b]\\")).toBe("a\\[b\\]\\\\");
  expect(escapeMentionLabel("a`b")).toBe("a\\`b");
});

/** What a global search with the whole pattern finds: what the two readers of a text must find too. */
const scanned = (text: string, flags: string) =>
  [...text.matchAll(new RegExp(MENTION_LINK_SOURCE, flags))].map(
    ({ 0: raw, 1: label, 2: kind, 3: id, index }) => ({
      raw,
      label,
      kind,
      id,
      index,
    }),
  );

test("mentionLinksIn finds what the pattern finds, whatever is mixed, an escaped opening too", () => {
  const pieces = [
    ..."[]()\\\n `a",
    "[@",
    "\\\\",
    "\\[",
    "\\]",
    "\\[@",
    "[@a\\",
    "Ann Lee",
    "](mention://page/",
    "](mention://",
    "mention://user/",
    "x1",
    "[@Ann](mention://user/u1)",
    "\\[@Ann](mention://user/u1)",
    "[@A \\[b\\]](mention://page/restricted:p-2)",
    "[@](mention://task/t3)",
    "[@a[@Ann](mention://user/u1)",
    "(mention://page/p",
    "[@a](mention://P/x)",
    "\u6f22",
    "\u0915\u093f",
    "\u{1f600}",
    "\\\u{1f600}",
    "\ud83d",
  ];
  let seed = 11;
  // In whole 32-bit steps: a product past 2^53 loses digits, and the same few texts come round again.
  const random = (below: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * below);
  };
  const tried = new Set<string>();
  let links = 0;
  for (let round = 0; round < 100_000; round++) {
    let text = "";
    for (let left = 1 + random(14); left > 0; left--)
      text += pieces[random(pieces.length)]!;
    tried.add(text);
    const found = [...mentionLinksIn(text)];
    links += found.length;
    const as = JSON.stringify(found);
    for (const flags of ["g", "gu"])
      if (as !== JSON.stringify(scanned(text, flags)))
        expect(found, JSON.stringify(text)).toEqual(scanned(text, flags));
    // No name a replacement takes out is left behind.
    const out = replaceMentionLinks(text, ({ id }) => `<${id}>`);
    if (out !== text.replace(new RegExp(MENTION_LINK_SOURCE, "g"), "<$3>"))
      expect.fail(JSON.stringify(text));
  }
  expect(tried.size).toBeGreaterThan(80_000);
  expect(links).toBeGreaterThan(50_000);
}, 60_000);

test("mentionParts leaves code as it is, however its backticks stand", () => {
  // The spans it was cut at before, by one pattern that read a long run again and again.
  const spans = /(?<!\\)(`+)[^]*?\1/g;
  const link = "[@Ann](mention://user/u1)";
  const pieces = ["`", "`", "``", "```", "\\", " ", "a", "\n", link];
  let seed = 7;
  const random = (below: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * below);
  };
  for (let round = 0; round < 50_000; round++) {
    let text = "";
    for (let left = 1 + random(14); left > 0; left--)
      text += pieces[random(pieces.length)]!;
    let expected = "";
    let from = 0;
    const plain = (part: string) =>
      replaceMentionLinks(part, ({ raw, label, index }) =>
        /(?:^|[^\\])(?:\\\\)*\\$/.test(part.slice(0, index)) ? raw : label,
      );
    for (const span of text.matchAll(spans)) {
      expected += plain(text.slice(from, span.index)) + span[0];
      from = span.index + span[0].length;
    }
    expected += plain(text.slice(from));
    if (mentionLabels(text) !== expected)
      expect(mentionLabels(text), JSON.stringify(text)).toBe(expected);
  }
}, 60_000);

test("the links of a text are read once: twice the text takes about twice as long, not four times", () => {
  const time = (text: string) => {
    let best = Infinity;
    for (let turn = 0; turn < 5; turn++) {
      const started = performance.now();
      replaceMentionLinks(text, ({ label }) => label);
      mentionLabels(`[a](mention://page/${text}`);
      mapMentionLinks(text);
      best = Math.min(best, performance.now() - started);
    }
    return best;
  };
  const shapes = [
    "\\[@",
    "[@",
    "[@\\",
    "[@a\\]",
    "\\\\[@",
    "\\[@a](",
    "[@x](mention://task/",
    "[@x](mention://task/a",
    "/restricted:x",
    "\\",
    "[@a\\[@b \\\\[@x](mention://task/t \\]",
  ].map((shape): [string, (length: number) => string] => [
    shape,
    (length) => shape.repeat(length / shape.length),
  ]);
  shapes.push(
    ["a run of backticks", (n) => `${"`".repeat(n / 2)} ${"x".repeat(n / 2)}`],
    ["a label of spaces", (n) => `[@a${" ".repeat(n)}b](mention://user/u1)`],
  );
  for (const [shape, of] of shapes) {
    const once = time(of(60_000));
    // A few milliseconds for a busy machine: read again from every opening it would be seconds.
    expect(time(of(120_000)), shape).toBeLessThan(3 * once + 20);
  }
}, 60_000);

test("a record mention is anything but a person or an agent", () => {
  expect(isRecordMentionKind("user")).toBe(false);
  expect(isRecordMentionKind("agent")).toBe(false);
  expect(isRecordMentionKind("page")).toBe(true);
  expect(isRecordMentionKind("subfamily")).toBe(true);
});

test("headingIds gives every heading a stable id, a repeat suffixed", () => {
  expect(headingIds(["Setup", "Wiring plan", "Setup", "Setup", "!!"])).toEqual([
    "setup",
    "wiring-plan",
    "setup-1",
    "setup-2",
    "heading",
  ]);
  // A suffix never collides with another heading's own id, whichever comes first.
  expect(headingIds(["A", "A", "A-1"])).toEqual(["a", "a-1", "a-1-1"]);
  expect(headingIds(["A-1", "A", "A"])).toEqual(["a-1", "a", "a-2"]);
});

test("image alt widths, destinations and media lines", () => {
  expect(parseImageAlt("Diagram|320")).toEqual({ alt: "Diagram", width: 320 });
  expect(parseImageAlt("a|b")).toEqual({ alt: "a|b" });
  expect(imageMarkdown({ src: "/a.png", alt: "Diagram", width: 320 })).toBe(
    "![Diagram|320](/a.png)",
  );
  expect(
    imageMarkdown({ src: "/a b.png", alt: "x [y]", title: 'say "hi"' }),
  ).toBe('![x \\[y\\]](</a b.png> "say \\"hi\\"")');
  // Alt text that merely ends like a width keeps it as text, both ways — its pipe a character
  // reference, so a table cell (which reads `\|` as `|`) cannot turn it into a width.
  expect(imageMarkdown({ src: "/a.png", alt: "hello|123" })).toBe(
    "![hello&#x7C;123](/a.png)",
  );
  expect(imageMarkdown({ src: "/a.png", alt: "a &amp; b" })).toBe(
    "![a &amp;amp; b](/a.png)",
  );
  expect(parseImageAlt("hello&#x7C;123")).toEqual({ alt: "hello&#x7C;123" });
  expect(parseImageAlt("hello\\|123")).toEqual({ alt: "hello|123" });
  expect(parseImageAlt("end\\\\|64")).toEqual({ alt: "end\\", width: 64 });
  // A stored size: the height rides with the width, both ways; a height alone is no size.
  expect(parseImageAlt("Diagram|320x180")).toEqual({
    alt: "Diagram",
    width: 320,
    height: 180,
  });
  expect(
    imageMarkdown({ src: "/a.png", alt: "Diagram", width: 320, height: 180 }),
  ).toBe("![Diagram|320x180](/a.png)");
  expect(imageMarkdown({ src: "/a.png", alt: "D", height: 180 })).toBe(
    "![D](/a.png)",
  );
  // Out of the parser's range, a size is left out rather than read back as alt text.
  expect(
    imageMarkdown({ src: "/a.png", alt: "T", width: 320, height: 100_000 }),
  ).toBe("![T|320](/a.png)");
  expect(imageMarkdown({ src: "/a.png", alt: "hello|12x34" })).toBe(
    "![hello&#x7C;12x34](/a.png)",
  );
  expect(markdownDestination("https://a.b/c")).toBe("https://a.b/c");
  expect(markdownDestination("/a\\_b?x=&amp;")).toBe("/a\\\\_b?x=&amp;amp;");
  expect(markdownDestination("/w/Foo_(bar)")).toBe("</w/Foo_(bar)>");
  expect(mediaMarkdown("video", '/v"1.mp4')).toBe(
    '<video src="/v%221.mp4"></video>',
  );
});

test("code fence info: language and wrap", () => {
  expect(parseCodeFenceInfo("ts wrap")).toEqual({ language: "ts", wrap: true });
  expect(parseCodeFenceInfo("")).toEqual({ language: undefined, wrap: false });
  expect(codeFenceInfo("ts", true)).toBe("ts wrap");
  expect(codeFenceInfo(null, true)).toBe("text wrap");
  expect(codeFenceInfo("ts", false)).toBe("ts");
});

test('parseDirectiveAttrs reads key="value" pairs, escapes and unknown keys; refuses anything else', () => {
  expect(
    parseDirectiveAttrs(
      'id="lb_1" v="1" note="say \\"hi\\" C:\\\\x" x-new="k"',
    ),
  ).toEqual({ id: "lb_1", v: "1", note: 'say "hi" C:\\x', "x-new": "k" });
  expect(parseDirectiveAttrs("")).toEqual({});
  expect(parseDirectiveAttrs("id=lb_1")).toBeNull();
  expect(parseDirectiveAttrs('id="a"v="1"')).toBeNull();
  expect(parseDirectiveAttrs('id="a" id="b"')).toBeNull();
  expect(parseDirectiveAttrs('Id="a"')).toBeNull();
});

test("readLiveBlock reads a whole live task list, or nothing", () => {
  const rows =
    "- [ ] [@Order glass](mention://task/t1) — To do\n- [x] [@Fix](mention://task/t2) — Done";
  const md = `:::tasks{id="lb_9f2c" v="1" status="open"}\n${rows}\n:::`;
  expect(readLiveBlock(`${md}\n\nafter`)).toEqual({
    raw: `${md}\n`,
    kind: "tasks",
    id: "lb_9f2c",
    query: { v: "1", status: "open" },
    snapshot: rows,
  });
  expect(readLiveBlock(':::tasks{v="1"}\n:::')).toEqual({
    raw: ':::tasks{v="1"}\n:::',
    kind: "tasks",
    id: null,
    query: { v: "1" },
    snapshot: "",
  });
  // No closing line, a line that is not a row, or attributes that do not parse: text.
  expect(readLiveBlock(`:::tasks{id="a"}\n${rows}`)).toBeNull();
  expect(readLiveBlock(':::tasks{id="a"}\nprose\n:::')).toBeNull();
  expect(readLiveBlock(":::tasks{id=a}\n:::")).toBeNull();
  expect(readLiveBlock(' :::tasks{id="a"}\n:::')).toBeNull();
});

test("readLiveBlock reads only the names the host reads; others stay text", () => {
  const table = ':::table{id="b1" view="v1"}\n:::';
  expect(readLiveBlock(table)).toBeNull();
  expect(readLiveBlock(table, { names: ["tasks", "table"] })).toMatchObject({
    kind: "table",
    id: "b1",
    query: { view: "v1" },
  });
  expect(
    readLiveBlock(':::tasks{id="a"}\n:::', { names: ["table"] }),
  ).toBeNull();
  // A name outside `[a-z][a-z0-9_]*` is never a block, listed or not.
  expect(
    readLiveBlock(':::Table{id="b1"}\n:::', { names: ["Table"] }),
  ).toBeNull();
});

test("liveBlockMarkdown writes what readLiveBlock reads: id first, rows only; `:::tasks` byte for byte", () => {
  const md = liveBlockMarkdown({
    kind: "tasks",
    id: "lb_1",
    query: { v: "1", note: 'a "b" \\ c', id: "ignored" },
    snapshot: "- [ ] [@A](mention://task/t1) — To do\nnot a row\n:::",
  });
  expect(md).toBe(
    ':::tasks{id="lb_1" v="1" note="a \\"b\\" \\\\ c"}\n- [ ] [@A](mention://task/t1) — To do\n:::',
  );
  expect(readLiveBlock(md)).toMatchObject({
    kind: "tasks",
    id: "lb_1",
    query: { v: "1", note: 'a "b" \\ c' },
  });
  expect(liveBlockMarkdown({ query: {}, snapshot: "" })).toBe(
    ":::tasks{}\n:::",
  );
  // Every stored `:::tasks` block reads and writes back unchanged.
  const stored =
    ':::tasks{id="lb_9f2c" v="1" status="open"}\n- [ ] [@Order glass](mention://task/t1) — To do\n- [x] [@Fix](mention://task/t2) — Done\n:::';
  const read = readLiveBlock(stored)!;
  expect(
    liveBlockMarkdown({
      kind: read.kind,
      id: read.id,
      query: read.query,
      snapshot: read.snapshot,
    }),
  ).toBe(stored);
  expect(
    liveBlockMarkdown({ kind: "table", id: "b1", query: { view: "v1" } }),
  ).toBe(':::table{id="b1" view="v1"}\n:::');
  expect(liveBlockMarkdown({ kind: "Bad-Name", query: {} })).toBe(
    ":::tasks{}\n:::",
  );
});

test("parseLiveBlockRows reads each row's box, record, label and status", () => {
  expect(
    parseLiveBlockRows(
      [
        "- [ ] [@Order \\[glass\\]](mention://task/t1) — To do",
        "- [x] [@Hidden](mention://task/restricted:t2) — Done",
        "- [X] [@No status](mention://task/t3)",
        "- [ ] [@A page](mention://page/p1) — Draft",
      ].join("\n"),
      "task",
    ),
  ).toEqual([
    { checked: false, id: "t1", label: "Order [glass]", status: "To do" },
    // A row the reader may not open reads as its kind, never its stored title.
    {
      checked: true,
      id: "restricted:t2",
      label: "Restricted item",
      status: "Done",
    },
    { checked: true, id: "t3", label: "No status", status: "" },
    {
      checked: false,
      id: null,
      label: "A page — Draft",
      status: "",
      parts: [
        { kind: "page", id: "p1", label: "A page", restricted: false },
        " — Draft",
      ],
    },
  ]);
  expect(parseLiveBlockRows("", "task")).toEqual([]);
  // Text after the mention that is not ` — <status>` is kept: the line reads as text.
  expect(
    parseLiveBlockRows(
      "- [ ] [@A](mention://task/t1) important details",
      "task",
    ),
  ).toEqual([
    {
      checked: false,
      id: null,
      label: "A important details",
      status: "",
      parts: [
        { kind: "task", id: "t1", label: "A", restricted: false },
        " important details",
      ],
    },
  ]);
  // A restricted mention in a row read as text gives away neither its stored title nor its id.
  const [row] = parseLiveBlockRows(
    "- [ ] [@Secret](mention://task/restricted:t9) extra",
    "task",
  );
  expect(row!.label).toBe("Restricted item extra");
  expect(row!.label).not.toMatch(/Secret|t9/);
});

test("a kind named like an object built-in is an unknown kind, never the inherited function", () => {
  expect(kindEntry({ task: 1 }, "constructor")).toBeUndefined();
  expect(mentionKindNoun("constructor")).toBe("Item");
  expect(mentionStateLabel("constructor", "restricted")).toBe(
    "Restricted item",
  );
  expect(mentionStateLabel("toString", "deleted", "Google Doc")).toBe(
    "Deleted Google Doc",
  );
});

test("a live block's rows may have no box: they read, round-trip and parse with `checked: null`", () => {
  const table =
    ':::table{id="b1"}\n- [@Row](mention://row/r1)\n- [@Row](mention://row/r2)\n:::';
  const read = readLiveBlock(table, { names: ["table"] })!;
  expect(read.snapshot).toBe(
    "- [@Row](mention://row/r1)\n- [@Row](mention://row/r2)",
  );
  expect(
    liveBlockMarkdown({
      kind: "table",
      id: "b1",
      query: read.query,
      snapshot: read.snapshot,
    }),
  ).toBe(table);
  expect(parseLiveBlockRows(read.snapshot, "row")).toEqual([
    { checked: null, id: "r1", label: "Row", status: "" },
    { checked: null, id: "r2", label: "Row", status: "" },
  ]);
  // The rows a snapshot card shows are the ones the reader keeps, whatever their characters.
  expect(
    parseLiveBlockRows("- Alpha\u2028Beta\n- [ ]\n- [x] \n- [x]foo", "row"),
  ).toEqual([
    { checked: null, id: null, label: "Alpha\u2028Beta", status: "" },
    { checked: null, id: null, label: "[x]foo", status: "" },
  ]);
  // A box with nothing after it is no row, boxed or not: the block stays text.
  for (const row of ["- [ ] ", "- [x] ", "- [ ]", "- [X]"])
    expect(readLiveBlock(`:::tasks{id="a"}\n${row}\n:::`)).toBeNull();
  // Still a line that is not a list item stops the block (it stays text).
  expect(
    readLiveBlock(':::table{id="b1"}\nRow\n:::', { names: ["table"] }),
  ).toBeNull();
  expect(
    liveBlockNames([
      ...DEFAULT_LIVE_BLOCK_KINDS,
      { name: "Bad", rowKind: "x", label: "X" },
    ]),
  ).toEqual(["tasks"]);
});

test("typedFirstLine: a long text's first line as typed — the line-start escape undone, mentions by name", () => {
  expect(typedFirstLine("\\# Title\nmore")).toBe("# Title");
  expect(typedFirstLine("\\- item")).toBe("- item");
  expect(typedFirstLine("\\> quote")).toBe("> quote");
  expect(typedFirstLine("1\\. first")).toBe("1. first");
  expect(typedFirstLine("&#32;indented")).toBe(" indented");
  expect(typedFirstLine("&#9;tabbed")).toBe("\ttabbed");
  expect(typedFirstLine("\\:::tasks{a=1}")).toBe(":::tasks{a=1}");
  // A backslash the editor did not add stays.
  expect(typedFirstLine("\\not escaped")).toBe("\\not escaped");
  expect(typedFirstLine("Hi [@Asha \\[R\\]](mention://user/u1)!")).toBe(
    "Hi Asha [R]!",
  );
  expect(typedFirstLine("")).toBe("");
  // A hard break (Shift+Enter) ends the first line without its marker.
  expect(typedFirstLine("1\\. QA first line\\\nsecond line")).toBe(
    "1. QA first line",
  );
  expect(typedFirstLine("first line  \nsecond")).toBe("first line");
  expect(typedFirstLine("abc  \n\nnext")).toBe("abc  ");
  // An escaped backslash at the end is text.
  expect(typedFirstLine("ends in \\\\\nnext")).toBe("ends in \\\\");
  // With no next line there is no break to drop.
  expect(typedFirstLine("only line \\")).toBe("only line \\");
});

test("the mention tokenizer: a restricted mention yields its kind's words and its opaque token, never its stored label", () => {
  const link = "[@Board plan](mention://page/restricted:p9)";
  const line = `See ${link} now`;
  // Every reader of a mention link goes through it: the link parser, the part splitter, the text
  // extractors and a live block's rows.
  const read = [
    parseMentionLink(link),
    mentionParts(line),
    typedFirstLine(line),
    mentionLabels(line),
    typedFirstLineParts(line),
    parseLiveBlockRows(`- [ ] ${link} — ${link}\n- [ ] ${link} extra`, "page"),
    mentionToken("page", "restricted:p9", "Board plan"),
    mentionToken("task", "t1", "Hidden", { restricted: true, noun: "Task" }),
  ];
  // `raw` is the source span a Markdown tokenizer consumes, not a value anything draws.
  expect(
    JSON.stringify(read, (key, value: unknown) =>
      key === "raw" ? undefined : value,
    ),
  ).not.toMatch(/Board plan|Hidden/);
  expect(parseMentionLink(link)).toEqual({
    raw: link,
    kind: "page",
    id: "restricted:p9",
    label: "Restricted item",
    restricted: true,
  });
  expect(read[7]).toMatchObject({ label: "Restricted task", restricted: true });
});

test("plain-text readers: a restricted link never shows its stored name, however its label is written", () => {
  const target = "(mention://page/restricted:p9)";
  const restricted = {
    kind: "page",
    id: "restricted:p9",
    label: "Restricted item",
    restricted: true,
  };
  for (const label of [
    "[@Board [secret] plan]",
    "[Board plan]",
    "[[Board]]",
    "[@Board `x` plan]",
    "[@Board `]` plan]",
    "[Board [@Ann](mention://user/u1)]",
    String.raw`[Board \] plan]`,
  ]) {
    const line = `See ${label}${target} now`;
    expect(mentionParts(line)).toEqual(["See ", restricted, " now"]);
    expect(mentionLabels(line)).toBe("See Restricted item now");
    expect(typedFirstLine(line)).toBe("See Restricted item now");
    expect(mapMentionLinks(line)).toBe(`See [@Restricted item]${target} now`);
  }
  expect(mentionLabels(`[Board](<mention://page/restricted:p9> "Board")`)).toBe(
    "Restricted item",
  );
  // Text that only looks like one, and links the reader may open, stay as written.
  for (const text of [
    `\`[Board]${target}\``,
    String.raw`\[Board]${target}`,
    `Board]${target}`,
    `[one\n\ntwo]${target}`,
    "[Plan](mention://page/p1) [x](https://a.example)",
  ])
    expect(mentionLabels(text)).toBe(text);
  expect(
    mentionLabels(
      `[a [b](https://a.example) [@Ann](mention://user/u1) [Board]${target}`,
    ),
  ).toBe("[a [b](https://a.example) Ann Restricted item");
});

test("mentionLabels: every mention link reads as its label; other text is untouched", () => {
  expect(
    mentionLabels("[@A](mention://user/u1) and [@B](mention://page/p2)"),
  ).toBe("A and B");
  expect(mentionLabels("[link](https://example.com)")).toBe(
    "[link](https://example.com)",
  );
  // Literal text the reader typed: an escaped link and a code span stay as they are.
  expect(mentionLabels("\\[@A](mention://user/u1)")).toBe(
    "\\[@A](mention://user/u1)",
  );
  expect(
    mentionLabels("`[@A](mention://user/u1)` and [@B](mention://user/u2)"),
  ).toBe("`[@A](mention://user/u1)` and B");
  expect(mentionLabels("[@](mention://page/p1)")).toBe("Untitled");
});

test("readHighlight: ==text== and a colour; spaces, escapes, code and link destinations never close it", () => {
  expect(readHighlight("==Ship **Friday**=={red} please")).toEqual({
    raw: "==Ship **Friday**=={red}",
    text: "Ship **Friday**",
    color: "red",
  });
  expect(readHighlight("==a==")).toEqual({
    raw: "==a==",
    text: "a",
    color: "yellow",
  });
  // `{yellow}` is the default; a colour the palette lacks stays text after the highlight.
  expect(readHighlight("==a=={yellow}")?.raw).toBe("==a=={yellow}");
  expect(readHighlight("==a=={orange}")?.raw).toBe("==a==");
  for (const none of [
    "== a==",
    "===a==",
    "==a ==",
    "==a\\==",
    "==a\n\nb==",
    "=a=",
    "==a",
  ])
    expect(readHighlight(none)).toBeNull();
  expect(readHighlight("==`x == y` z==")?.text).toBe("`x == y` z");
  expect(readHighlight("==[a](https://x.y/?q==1) b==")?.text).toBe(
    "[a](https://x.y/?q==1) b",
  );
  expect(readHighlight("==a\nb==")?.text).toBe("a\nb");
  expect(highlightMarkdown("x", "green")).toBe("==x=={green}");
  expect(highlightMarkdown("x")).toBe("==x==");
});

test("highlightText and typedFirstLine read a highlight as its text", () => {
  expect(highlightText("Ship ==Friday=={red}, a == b, `==c==`")).toBe(
    "Ship Friday, a == b, `==c==`",
  );
  expect(highlightText("\\==a== and ==open")).toBe("\\==a== and ==open");
  // A code span closes only on a run of its own length.
  expect(highlightText("`a``` ==b=={red} c`")).toBe("`a``` ==b=={red} c`");
  expect(
    typedFirstLine("==Due== [@Asha](mention://user/u1)=={blue}\nmore"),
  ).toBe("Due Asha=={blue}");
  expect(typedFirstLine("==Due [@Asha](mention://user/u1)=={blue}\nmore")).toBe(
    "Due Asha",
  );
  expect(
    new RegExp(HIGHLIGHT_SUFFIX_SQL, "g")[Symbol.replace](
      "==a=={green} b",
      "==",
    ),
  ).toBe("==a== b");
});

test("host kind nouns name a restricted mention made without a resolver", () => {
  try {
    setMentionKindNouns({ task: "Task", crm: "CRM", user: "Member" });
    expect(mentionToken("task", "restricted:t9", "Secret plan").label).toBe(
      "Restricted task",
    );
    expect(mentionStateLabel("crm", "deleted")).toBe("Deleted CRM");
    expect(mentionKindNoun("user")).toBe("Member");
    expect(mentionKindNoun("task", "Job")).toBe("Job");
    expect(mentionKindNoun("toString")).toBe("Item");
  } finally {
    setMentionKindNouns({});
  }
  expect(mentionToken("task", "restricted:t9", "Secret plan").label).toBe(
    "Restricted item",
  );
});
