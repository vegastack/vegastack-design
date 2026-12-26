// @vegastack text-edit@0.205.10 sha256-IwE63GeGYLn1FIscBPKMd+oN4e5SVT2RTiEPrOTJM4M=

// @vegastack text-edit

import { Fragment, type Node as PMNode, type NodeType } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";

/* ---
Where a dragged block can land: between the blocks of the document, of an open toggle and of a
callout, in a closed toggle, and, for list lines, in any list of their kind or out of one.
--- */

const LISTS = new Set(["bulletList", "orderedList", "taskList"]);
const ITEMS = new Set(["listItem", "taskItem"]);
/** Blocks other blocks can be dropped into. */
const HOLDS = new Set(["callout", "toggle"]);

/** How far left of a list, or of a block, the pointer still means that one: a line's grip is further out. */
const REACH = { items: 44, blocks: 16 };

/** One place a dragged run of blocks can land. */
export interface TextEditDrop {
  /** Where it is inserted, in the document before the move. */
  pos: number;
  /** The list a line needs around it where there is none. */
  wrap: NodeType | null;
  /** Where the blocks are already: a drop here moves nothing. */
  own: boolean;
  depth: number;
  /** The empty room between the two blocks it is between. */
  top: number;
  bottom: number;
  /** The drop line. */
  line: number;
  left: number;
  right: number;
}

function runOf(doc: PMNode, pos: number, count: number) {
  const $pos = doc.resolve(pos);
  const parent = $pos.parent;
  const index = $pos.index();
  const nodes: PMNode[] = [];
  for (let at = index; at < Math.min(index + count, parent.childCount); at++)
    nodes.push(parent.child(at));
  const size = nodes.reduce((sum, node) => sum + node.nodeSize, 0);
  return { $pos, parent, index, nodes, end: pos + size };
}

/** Every place the `count` blocks from `pos` can be dropped, measured on screen. */
export function textEditDropPlaces(
  view: EditorView,
  pos: number,
  count: number,
): TextEditDrop[] {
  const { doc } = view.state;
  const { $pos, parent: source, index, nodes, end } = runOf(doc, pos, count);
  if (nodes.length === 0) return [];
  const home = $pos.start();
  const items = ITEMS.has(nodes[0]!.type.name);
  const places: TextEditDrop[] = [];

  const fits = (parent: PMNode, slot: number, own: boolean) => {
    const children = [...parent.content.content];
    if (own) {
      const moved = children.splice(index, nodes.length);
      children.splice(slot > index ? slot - nodes.length : slot, 0, ...moved);
      return parent.type.validContent(Fragment.from(children));
    }
    if (items && !LISTS.has(parent.type.name)) {
      // Beside a list of its own kind it would only join it again: that list has the place.
      if (
        children[slot - 1]?.type === source.type ||
        children[slot]?.type === source.type
      )
        return false;
      children.splice(slot, 0, source.type.create(null, nodes));
    } else children.splice(slot, 0, ...nodes);
    return parent.type.validContent(Fragment.from(children));
  };

  const visit = (parent: PMNode, start: number, depth: number) => {
    const boxes: (DOMRect | null)[] = [];
    const starts: number[] = [];
    parent.forEach((child, offset) => {
      starts.push(start + offset);
      const dom = view.nodeDOM(start + offset);
      const box =
        dom instanceof HTMLElement ? dom.getBoundingClientRect() : null;
      boxes.push(box && box.height > 0 ? box : null);
    });
    starts.push(start + parent.content.size);
    const same = start === home;
    const name = parent.type.name;
    const holds =
      same || depth === 0 || HOLDS.has(name) || (items && LISTS.has(name));
    const seen = boxes.filter((box) => box !== null);
    if (holds && seen.length > 0) {
      const left = Math.min(...seen.map((box) => box.left));
      const right = Math.max(...seen.map((box) => box.right));
      for (let slot = 0; slot <= boxes.length; slot++) {
        const own = same && slot >= index && slot <= index + nodes.length;
        if (!own && !fits(parent, slot, same)) continue;
        const above = slot > 0 ? boxes[slot - 1] : null;
        const below = slot < boxes.length ? boxes[slot] : null;
        // A closed toggle takes a block at its end, shown under its title.
        const closed =
          name === "toggle" && slot === boxes.length && !above && boxes[0];
        if (!above && !below && !closed) continue;
        const middle = closed ? closed.top + closed.height / 2 : 0;
        places.push({
          pos: starts[slot]!,
          wrap: items && !LISTS.has(name) && !same ? source.type : null,
          own,
          depth,
          top: closed ? middle : (above?.bottom ?? below!.top),
          bottom: closed ? middle : (below?.top ?? above!.bottom),
          line: closed ? closed.bottom : (below?.top ?? above!.bottom),
          left,
          right,
        });
      }
    }
    parent.forEach((child, offset) => {
      const at = start + offset;
      if (at >= pos && at < end) return;
      const kind = child.type.name;
      if (HOLDS.has(kind) || LISTS.has(kind) || ITEMS.has(kind))
        visit(child, at + 1, depth + 1);
    });
  };
  visit(doc, 0, 0);
  // A table in a list line, say: its own neighbours are places too.
  if (!places.some((place) => place.own))
    visit(source, home, $pos.depth === 0 ? 0 : $pos.depth);
  return places;
}

/**
 * The place the pointer means: the nearest one, and where two are level (a toggle's last line and
 * the line under the toggle) the inner one only once the pointer is inside it.
 */
export function placeAt(
  places: readonly TextEditDrop[],
  x: number,
  y: number,
  items: boolean,
): TextEditDrop | null {
  const away = ({ top, bottom }: TextEditDrop) =>
    y < top ? top - y : y > bottom ? y - bottom : 0;
  const least = Math.min(...places.map(away));
  const level = places
    .filter((place) => away(place) <= least + 3)
    .sort((a, b) => b.depth - a.depth || away(a) - away(b));
  const reach = items ? REACH.items : REACH.blocks;
  return level.find((place) => place.left - reach <= x) ?? level.at(-1) ?? null;
}

/**
 * Move the `count` blocks from `pos` to `place`, as one step. A list left without lines goes, and
 * a callout or a toggle left without text keeps an empty line.
 */
export function moveBlocks(
  view: EditorView,
  pos: number,
  count: number,
  place: TextEditDrop,
): boolean {
  if (place.own) return false;
  const { state } = view;
  const { $pos, nodes, end } = runOf(state.doc, pos, count);
  let from = pos;
  let to = end;
  for (let depth = $pos.depth; depth > 0; depth--) {
    if (!LISTS.has($pos.node(depth).type.name)) break;
    if (from !== $pos.start(depth) || to !== $pos.end(depth)) break;
    from = $pos.before(depth);
    to = $pos.after(depth);
  }
  if (place.pos > from && place.pos < to) return false;
  const $from = state.doc.resolve(from);
  const first = $from.index();
  const last = state.doc.resolve(to).index();
  const rest = $from.parent.content.content.filter(
    (_, at) => at < first || at >= last,
  );
  const paragraph = state.schema.nodes.paragraph!;
  const { tr } = state;
  if (
    $from.parent.type.validContent(Fragment.from(rest)) ||
    ($from.start() <= place.pos && place.pos <= $from.end())
  )
    tr.delete(from, to);
  else tr.replaceWith(from, to, paragraph.create());
  const insertAt = tr.mapping.map(place.pos, place.pos <= from ? -1 : 1);
  tr.insert(insertAt, place.wrap ? place.wrap.create(null, nodes) : nodes);
  const by = insertAt + (place.wrap ? 1 : 0) - pos;
  // A card or a divider holds no text: a run ending in one is selected up to the line after it.
  const past =
    nodes.at(-1)!.isAtom && tr.doc.resolve(end + by).nodeAfter?.isTextblock;
  const inRun = (at: number) =>
    at < end ? at + by : end + by + (past ? 1 : -1);
  const { selection } = state;
  tr.setSelection(
    // An end that only touches the next block's start stays with the moved blocks, so the same
    // ones are selected for the next move.
    selection instanceof TextSelection &&
      selection.from > pos &&
      selection.from < end
      ? TextSelection.between(
          tr.doc.resolve(inRun(selection.anchor)),
          tr.doc.resolve(inRun(selection.head)),
        )
      : TextSelection.near(tr.doc.resolve(insertAt + 1)),
  );
  view.dispatch(tr.scrollIntoView());
  return true;
}
