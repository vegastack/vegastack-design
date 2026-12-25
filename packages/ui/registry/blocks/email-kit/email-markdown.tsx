// @vegastack email-kit@0.205.10 sha256-6gIW93h+7BcD4IytlBY2TcJEWkqu2jCQAGrGu+KO7Yk=

import {
  cloneElement,
  Fragment,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { Lexer, type Token, type Tokens } from "marked";
import { Heading, Hr, Link, Section, Text } from "react-email";
import { emailColors, emailFontFamily, emailRadius } from "./email-tokens";

/**
 * Markdown (CommonMark + GFM) as email-safe React: the same reading styles the
 * in-app notes use (`MarkdownView`'s prose — heading scale, lists, bold, task
 * checkboxes, quotes, code), with inline styles and the kit's `vs-*` dark-mode
 * hooks. Never injects HTML: raw HTML and images are dropped, mention links
 * (`mention://…`) read as their bold label, exactly as it is stored, and only http(s) or in-app
 * links stay links. A link inside a link's label is its words, never a link of its own.
 * Relative imports only, so a worker can render it.
 *
 * @example
 * <EmailMarkdown markdown={notes.summary} appUrl="https://app.example.com" />
 */

/** The words for a `mention://<kind>/restricted:<id>` link ("Restricted item"), else null. */
function restrictedMentionLabel(href: string): string | null {
  const [kind = "", id = ""] = href.slice("mention://".length).split("/");
  if (!id.startsWith("restricted:")) return null;
  const noun = { user: "person", agent: "agent", file: "file" }[kind] ?? "item";
  return `Restricted ${noun}`;
}

const c = emailColors.light;
const font = emailFontFamily;
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const body: CSSProperties = {
  color: c.text,
  fontFamily: font,
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 12px",
};

const HEADING: Record<number, CSSProperties> = {
  1: { fontSize: "18px", lineHeight: "26px", margin: "24px 0 8px" },
  2: { fontSize: "17px", lineHeight: "26px", margin: "20px 0 6px" },
  3: { fontSize: "15px", lineHeight: "24px", margin: "16px 0 4px" },
};

/** A link target the email may carry: http(s), or an in-app path on the app's origin. */
function safeHref(href: string, appUrl: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//"))
    return new URL(href, appUrl).toString();
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** `inLink`: inside a link's label, where a further link is only its words. */
type Ctx = { appUrl: string; inLink?: boolean };

function inline(tokens: readonly Token[] | undefined, ctx: Ctx): ReactNode {
  return (tokens ?? []).map((token, i) => (
    <Fragment key={i}>{inlineToken(token, ctx)}</Fragment>
  ));
}

function inlineToken(token: Token, ctx: Ctx): ReactNode {
  switch (token.type) {
    case "strong":
      return (
        <strong style={{ fontWeight: 600 }}>{inline(token.tokens, ctx)}</strong>
      );
    case "em":
      return <em>{inline(token.tokens, ctx)}</em>;
    case "del":
      return <s>{inline(token.tokens, ctx)}</s>;
    case "codespan":
      return (
        <code
          className="vs-quote"
          style={{
            backgroundColor: c.quoteBg,
            borderRadius: emailRadius.inline,
            fontFamily: mono,
            fontSize: "13px",
            padding: "1px 4px",
          }}
        >
          {(token as Tokens.Codespan).text}
        </code>
      );
    case "br":
      return <br />;
    case "link": {
      const link = token as Tokens.Link;
      // A mention reads as its name: a person as `@name`, anything else as its label. One the
      // reader may not open reads as its kind, never its stored name: the grammar's
      // `mentionToken` rule, restated here because the kit imports nothing outside itself.
      if (link.href.startsWith("mention://"))
        return (
          <strong style={{ fontWeight: 600 }}>
            {restrictedMentionLabel(link.href) ?? storedLabel(link)}
          </strong>
        );
      const label = inline(link.tokens, { ...ctx, inLink: true });
      const href = ctx.inLink ? null : safeHref(decode(link.href), ctx.appUrl);
      return href ? (
        <Link
          href={href}
          className="vs-text"
          style={{ color: c.text, textDecoration: "underline" }}
        >
          {label}
        </Link>
      ) : (
        label
      );
    }
    case "image":
    case "html":
      return null;
    case "escape":
    case "text": {
      const text = token as Tokens.Text;
      return text.tokens ? inline(text.tokens, ctx) : decode(text.text);
    }
    default:
      return "text" in token && typeof token.text === "string"
        ? decode(token.text)
        : null;
  }
}

/** Named entities the notes can carry; numeric ones decode generally. */
const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

/** marked escapes `&<>"'` in text and keeps source entities; React escapes again, so decode first. */
const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1] === "x" || entity[1] === "X"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED[entity.toLowerCase()] ?? match;
  });

/**
 * A mention's label as plain words, exactly as it is stored: a name is neither Markdown nor HTML, so
 * a person called `[x](https://…)`, `**Ann**` or `&lt;b&gt;` reads as that. Read from the source,
 * since marked has already taken the backslashes before brackets out of `text`: walking the two
 * together, once, ends where the label does.
 */
function storedLabel({ raw, text }: Tokens.Link): string {
  let end = 1;
  for (let i = 0; i < text.length; i += 1, end += 1) {
    if (raw[end] === "\\" && (raw[end + 1] === "[" || raw[end + 1] === "]"))
      end += 1;
    // `<https://…>` and the like: no brackets around a label.
    if (raw[end] !== text[i]) return text;
  }
  return raw.slice(1, end).replace(/\\([!-/:-@[-`{-~])/g, "$1");
}

function block(token: Token, ctx: Ctx, key: number): ReactNode {
  switch (token.type) {
    case "heading": {
      const h = token as Tokens.Heading;
      const level = Math.min(Math.max(h.depth, 1), 3);
      return (
        <Heading
          key={key}
          as={level === 1 ? "h2" : level === 2 ? "h3" : "h4"}
          className="vs-text"
          style={{
            color: c.text,
            fontFamily: font,
            fontWeight: 600,
            ...HEADING[level],
          }}
        >
          {inline(h.tokens, ctx)}
        </Heading>
      );
    }
    case "paragraph":
      return (
        <Text key={key} className="vs-text" style={body}>
          {inline((token as Tokens.Paragraph).tokens, ctx)}
        </Text>
      );
    case "list": {
      const list = token as Tokens.List;
      const Tag = list.ordered ? "ol" : "ul";
      // An ordered list keeps its first number ("3." stays 3).
      const start =
        list.ordered && Number(list.start) > 1 ? Number(list.start) : undefined;
      return (
        <Tag
          key={key}
          start={start}
          style={{ ...body, paddingLeft: "24px", margin: "0 0 12px" }}
        >
          {list.items.map((item, i) => (
            <li
              key={i}
              className="vs-text"
              style={{
                color: c.text,
                margin: "0 0 4px",
                listStyleType: item.task ? "none" : undefined,
              }}
            >
              {item.task ? (item.checked ? "☑ " : "☐ ") : null}
              {item.tokens.map((child, j) =>
                child.type === "text" || child.type === "paragraph" ? (
                  <Fragment key={j}>
                    {/* A loose item's second paragraph starts on its own line. */}
                    {item.tokens
                      .slice(0, j)
                      .some(
                        (t) => t.type === "text" || t.type === "paragraph",
                      ) ? (
                      <>
                        <br />
                        <br />
                      </>
                    ) : null}
                    {inline((child as Tokens.Text).tokens ?? [child], ctx)}
                  </Fragment>
                ) : child.type === "checkbox" ? null : (
                  block(child, ctx, j)
                ),
              )}
            </li>
          ))}
        </Tag>
      );
    }
    case "blockquote":
      return (
        <Section
          key={key}
          className="vs-quote-bar"
          style={{
            borderLeft: `3px solid ${c.quoteBar}`,
            margin: "0 0 12px",
            paddingLeft: "12px",
          }}
        >
          {(token as Tokens.Blockquote).tokens.map((child, i) =>
            block(child, ctx, i),
          )}
        </Section>
      );
    case "code":
      return (
        <Text
          key={key}
          className="vs-quote vs-text"
          style={{
            ...body,
            backgroundColor: c.quoteBg,
            borderRadius: emailRadius.block,
            fontFamily: mono,
            fontSize: "13px",
            lineHeight: "20px",
            padding: "8px 12px",
            whiteSpace: "pre-wrap",
          }}
        >
          {(token as Tokens.Code).text}
        </Text>
      );
    case "table": {
      // A table reads as one line per row: email clients mangle wide tables.
      const table = token as Tokens.Table;
      return (
        <Fragment key={key}>
          {[table.header, ...table.rows].map((row, i) => (
            <Text
              key={i}
              className="vs-text"
              style={{
                ...body,
                margin: i === table.rows.length ? "0 0 12px" : "0 0 4px",
                fontWeight: i === 0 ? 600 : 400,
              }}
            >
              {row.map((cell, j) => (
                <Fragment key={j}>
                  {j > 0 ? " · " : null}
                  {inline(cell.tokens, ctx)}
                </Fragment>
              ))}
            </Text>
          ))}
        </Fragment>
      );
    }
    case "hr":
      return (
        <Hr
          key={key}
          className="vs-rule"
          style={{ borderTop: `1px solid ${c.border}`, margin: "16px 0" }}
        />
      );
    default:
      return null;
  }
}

/** Props for `EmailMarkdown`. */
export interface EmailMarkdownProps {
  /** The Markdown source (CommonMark + GFM). */
  markdown: string;
  /** The app's origin; in-app paths (`/tasks/1`) resolve against it. */
  appUrl: string;
  /**
   * Keep each single line break as a break (marked's `breaks`), as a person's typed comment
   * means it, rather than joining the lines into one paragraph.
   * @default false
   */
  breaks?: boolean;
  /**
   * The last block keeps no bottom margin, so a box around it pads it evenly.
   * @default false
   */
  flush?: boolean;
}

/** `margin` with its bottom side 0 ("0 0 12px" → "0 0 0", "16px 0" → "16px 0 0"). */
function noBottomMargin(margin: CSSProperties["margin"]): string {
  const parts = String(margin ?? "0")
    .trim()
    .split(/\s+/);
  const [top, right = top, , left = right] = parts;
  return `${top} ${right} 0 ${left}`;
}

/** The node with its last block's bottom margin 0 (into a table's fragment of rows). */
function flushLast(node: ReactNode): ReactNode {
  if (!isValidElement(node)) return node;
  const el = node as ReactElement<{
    style?: CSSProperties;
    children?: ReactNode;
  }>;
  if (el.type === Fragment) {
    const kids = ([] as ReactNode[]).concat(el.props.children);
    return cloneElement(
      el,
      undefined,
      ...kids.slice(0, -1),
      flushLast(kids.at(-1)),
    );
  }
  const style = el.props.style ?? {};
  return cloneElement(el, {
    style: { ...style, margin: noBottomMargin(style.margin) },
  });
}

/**
 * Markdown as email blocks; links resolve against `appUrl`.
 *
 * @example
 * <EmailMarkdown markdown="## Decisions\n- Ship on **Friday**" appUrl="https://app.example.com" />
 */
export function EmailMarkdown({
  markdown,
  appUrl,
  breaks = false,
  flush = false,
}: EmailMarkdownProps) {
  const tokens = new Lexer({ gfm: true, breaks }).lex(markdown);
  const blocks: ReactNode[] = tokens
    .map((token, i) => block(token, { appUrl }, i))
    .filter((b) => b != null);
  if (flush && blocks.length > 0) blocks.push(flushLast(blocks.pop()));
  return <>{blocks}</>;
}
