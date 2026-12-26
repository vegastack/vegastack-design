import { Schema, type SchemaSpec } from "@tiptap/pm/model";
import {
  initProseMirrorDoc,
  prosemirrorToYDoc,
  updateYFragment,
} from "@tiptap/y-tiptap";
import { expect, test } from "vitest";
import { docToMarkdown, markdownToDoc } from "@/lib/text-edit-markdown";
import { textEditSchema } from "@/lib/text-edit-schema";
import published from "../../test/fixtures/text-edit-schema.published.json";

/*
 * Old and new versions are open side by side: a browser tab from yesterday, a server that deploys an
 * hour later. An editor deletes from the shared document whatever its schema doesn't know, for everybody.
 * The fixture is the schema of the last release (its name is in it). When a release has brought a new
 * type to every client and server, write the fixture again from that release's `textEditSchema()`.
 */
const old = new Schema({
  nodes: published.nodes,
  marks: published.marks,
} as unknown as SchemaSpec);

const EVERYTHING = `# Title

Some **bold**, *italic*, ~~old~~, ==marked==, \`code\` and [a link](https://a.test).

Hello **[company](gap://company.name)**, on [which day?](gap://), for [@Value](mention://value/deal.d1.value) from [@Ben](mention://user/u1).

- one
  - two

1. three

- [ ] [four](gap://four)

> quoted

> [!NOTE]
> a note

<details open><summary>More</summary>

inside

</details>

| [Room](gap://room) | Lights |
| ------------------ | ------ |
| 27                 | 4      |

\`\`\`ts
const a = 1;
\`\`\`

---

![Plan](https://a.test/plan.png)`;

test("the last release keeps every word of what this version writes, when both are open", () => {
  const written = markdownToDoc(EVERYTHING);
  const shared = prosemirrorToYDoc(written, "default");
  const fragment = shared.getXmlFragment("default");
  const before = fragment.toString();
  // Opened there, nothing goes.
  const { doc } = initProseMirrorDoc(fragment, old);
  expect(fragment.toString()).toBe(before);
  // Typed in there, only that changes.
  const typed = doc.toJSON();
  const line = typed.content[2].content[0];
  line.text = `Well. ${line.text}`;
  shared.transact(() =>
    updateYFragment(shared, fragment, old.nodeFromJSON(typed), {
      mapping: new Map(),
      isOMark: new Map(),
    }),
  );
  const back = initProseMirrorDoc(fragment, textEditSchema()).doc;
  expect(docToMarkdown(back)).toBe(
    docToMarkdown(written).replace("Hello", "Well. Hello"),
  );
});

test("this version stores no type and no attribute the last release doesn't know", () => {
  const known = (kind: "nodes" | "marks") => (name: string) =>
    Object.keys(
      (published[kind] as Record<string, { attrs: object }>)[name]?.attrs ?? {},
    );
  const { nodes, marks } = textEditSchema();
  for (const [kind, types] of [
    ["nodes", nodes],
    ["marks", marks],
  ] as const)
    for (const [name, type] of Object.entries(types)) {
      expect(Object.keys(published[kind]), `${kind}: ${name}`).toContain(name);
      for (const attr of Object.keys(type.spec.attrs ?? {}))
        expect(known(kind)(name), `${name}: ${attr}`).toContain(attr);
    }
});
