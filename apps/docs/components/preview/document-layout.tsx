"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DocumentLayout,
  DocumentLayoutBlock,
  DocumentLayoutBlockAction,
  DocumentLayoutBlockFooter,
  DocumentLayoutBlockHeader,
  DocumentLayoutBlockRow,
  DocumentLayoutBlockRowMain,
  DocumentLayoutBlockRowMeta,
  DocumentLayoutBlockRowRef,
  DocumentLayoutBlockRows,
  DocumentLayoutBlockTable,
  DocumentLayoutBlockTableBody,
  DocumentLayoutBlockTableCell,
  DocumentLayoutBlockTableColumn,
  DocumentLayoutBlockTableHead,
  DocumentLayoutBlockTableRow,
  DocumentLayoutBlockTitle,
  DocumentLayoutPageItem,
  DocumentLayoutPageLink,
  DocumentLayoutPageList,
  DocumentLayoutSection,
  DocumentLayoutSectionButton,
  DocumentLayoutBody,
  DocumentLayoutContents,
  DocumentLayoutFoot,
  DocumentLayoutHeader,
  DocumentLayoutIcon,
  DocumentLayoutMargin,
  DocumentLayoutSkeleton,
  DocumentLayoutTitle,
  DocumentLayoutTitleGroup,
} from "@/components/ui/document-layout";
import { fileTone } from "@/lib/file-kind";
import { IconTile } from "@/components/ui/icon-tile";
import { MarkdownView } from "@/components/ui/markdown-view";
import { TableOfContents } from "@/components/ui/table-of-contents";

const PAGE = `Pricing for the annual plan is set per seat and billed once a year. Teams that grow during the term add seats at the same rate, prorated to the renewal date, and a team that shrinks keeps its seats until the term ends.

## Seats

Discounts apply from twenty seats. Every plan includes the same support, the same storage and the same security review, so the choice between plans is about the number of people, never about features.

## Renewal

- Annual plans renew on the same date each year
- Monthly plans can move to annual at any time

## Limits

Seats are capped at 500 per workspace; a larger organisation splits into workspaces.`;

const EVERYTHING = `Every block a page can hold, at the document's own scale, with a word that will not wrap on its own: Hochspannungsgleichstromübertragungsleitungsmast.

# A first heading

Text runs at 16 on 28, with \`inline code\` in a quiet chip and [a link](#).

## Lists

- Seats are counted on the first of the month, and a long item wraps under its own text rather than under its marker
  - A nested item
    - And one under that
- Discounts start at twenty

1. Read the brief
2. Order the samples

### A wide table

| Fixture | Location | Supplier | Status | Quantity | Unit price | Delivery | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Linear pendant | Atrium | Coatwell | Sent | 12 | 4,200 | 14 Dec | Black finish |
| Strip light | Lobby | Kestrel | Requested | 48 | 860 | 21 Dec | 3000 K |

#### Code and pictures

\`\`\`ts
export const perSeat = (seats: number) => (seats >= 20 ? 0.85 : 1) * LIST_PRICE_PER_SEAT_PER_YEAR;
\`\`\`

![The atrium](/preview/render-lobby.svg)

> A quote is a rule and an indent.
`;

const OUTLINE = ["Seats", "Renewal", "Limits"].map((text) => ({
  id: text.toLowerCase(),
  level: 2,
  text,
}));

/** The contents rail in the gutter before the text: it opens into the list on hover or focus. */
function Contents() {
  return (
    <DocumentLayoutContents>
      <TableOfContents
        variant="rail"
        side="start"
        sticky={false}
        items={OUTLINE}
      />
    </DocumentLayoutContents>
  );
}

function Header() {
  return (
    <DocumentLayoutHeader>
      <DocumentLayoutTitleGroup>
        <DocumentLayoutIcon>
          <IconTile icon={<FileText />} tone={fileTone("page")} size={32} />
        </DocumentLayoutIcon>
        <DocumentLayoutTitle>Pricing v2</DocumentLayoutTitle>
      </DocumentLayoutTitleGroup>
      <p className="truncate text-sm text-muted-foreground">
        Updated 3m ago by Sanjay
      </p>
    </DocumentLayoutHeader>
  );
}

/**
 * A page read as a document, at the width the preview has: the comment margin after the text
 * from L (60rem), the contents rail in the gutter before it from M (40rem) — the gutter is kept
 * either way, so the text never moves for it — and the text alone at S. Resize the window to
 * watch the tiers.
 */
export function documentLayout(): ReactNode {
  return (
    <Wrapper className="block p-0 py-8">
      <DocumentLayout margin className="px-4 sm:px-8">
        <Header />
        <Contents />
        <DocumentLayoutBody>
          <MarkdownView typeScale="document" headingIds>
            {PAGE}
          </MarkdownView>
        </DocumentLayoutBody>
        <DocumentLayoutFoot>
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-medium">Pages inside · 2</h2>
            <ul className="flex flex-col divide-y divide-border text-sm">
              <li className="py-2">Annual plan</li>
              <li className="py-2">Add-ons</li>
            </ul>
          </section>
        </DocumentLayoutFoot>
        <DocumentLayoutMargin>
          <div className="rounded-block border border-border bg-card p-3 text-sm">
            <p className="font-medium">Priya · 2m</p>
            <p className="text-muted-foreground">
              Is the 20-seat discount right?
            </p>
          </div>
        </DocumentLayoutMargin>
      </DocumentLayout>
    </Wrapper>
  );
}

/** Wide: the text column fills the width less the gutters and the margin — each reader's choice. */
export function documentLayoutWide(): ReactNode {
  return (
    <Wrapper className="block p-0 py-8">
      <DocumentLayout measure="wide" className="px-4 sm:px-8">
        <Header />
        <DocumentLayoutBody>
          <MarkdownView typeScale="document">{PAGE}</MarkdownView>
        </DocumentLayoutBody>
      </DocumentLayout>
    </Wrapper>
  );
}

function Thread({ who, text }: { who: string; text: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-block border border-border bg-muted/30 p-3 text-sm">
      <p className="font-medium">{who}</p>
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}

/** The layout's skeleton while a document loads. */
export function documentLayoutSkeleton(): ReactNode {
  return (
    <Wrapper className="block p-0 py-8">
      <DocumentLayoutSkeleton margin icon className="px-4 sm:px-8" />
    </Wrapper>
  );
}

/** What a document holds besides its prose: a live block in the text and its pages at the foot. */
export function documentLayoutSections(): ReactNode {
  return (
    <Wrapper className="block p-0 py-8">
      <DocumentLayout className="px-4 sm:px-8">
        <Header />
        <DocumentLayoutBody>
          <DocumentLayoutBlock>
            <DocumentLayoutBlockHeader>
              <DocumentLayoutBlockTitle>
                Open tasks · this page
              </DocumentLayoutBlockTitle>
              <Button variant="ghost" size="sm">
                Filter
              </Button>
            </DocumentLayoutBlockHeader>
            <DocumentLayoutBlockRows aria-label="Tasks">
              <DocumentLayoutBlockRow>
                <DocumentLayoutBlockRowMain>
                  <DocumentLayoutBlockRowRef>T-12</DocumentLayoutBlockRowRef>
                  Order the seat licences
                </DocumentLayoutBlockRowMain>
                <DocumentLayoutBlockRowMeta>
                  due Oct 24
                </DocumentLayoutBlockRowMeta>
              </DocumentLayoutBlockRow>
              <DocumentLayoutBlockRow>
                <DocumentLayoutBlockRowMain>
                  <DocumentLayoutBlockRowRef>T-14</DocumentLayoutBlockRowRef>
                  Send the renewal dates to finance
                </DocumentLayoutBlockRowMain>
                <DocumentLayoutBlockRowMeta>
                  due Oct 30
                </DocumentLayoutBlockRowMeta>
              </DocumentLayoutBlockRow>
            </DocumentLayoutBlockRows>
            <DocumentLayoutBlockFooter>
              <DocumentLayoutBlockAction>
                Open in Tasks →
              </DocumentLayoutBlockAction>
            </DocumentLayoutBlockFooter>
          </DocumentLayoutBlock>
          <DocumentLayoutBlock>
            <DocumentLayoutBlockHeader>
              <DocumentLayoutBlockTitle>
                Sample requests · SR
              </DocumentLayoutBlockTitle>
            </DocumentLayoutBlockHeader>
            <DocumentLayoutBlockTable columns={3} aria-label="Sample requests">
              <DocumentLayoutBlockTableHead>
                <DocumentLayoutBlockTableRow>
                  <DocumentLayoutBlockTableColumn primary>
                    Name
                  </DocumentLayoutBlockTableColumn>
                  <DocumentLayoutBlockTableColumn>
                    Status
                  </DocumentLayoutBlockTableColumn>
                  <DocumentLayoutBlockTableColumn>
                    Qty
                  </DocumentLayoutBlockTableColumn>
                </DocumentLayoutBlockTableRow>
              </DocumentLayoutBlockTableHead>
              <DocumentLayoutBlockTableBody>
                {[
                  ["Lux survey for the atrium refit", "Requested", "12"],
                  ["Sample of the linear pendant", "Sent", "3"],
                ].map(([name, status, qty]) => (
                  <DocumentLayoutBlockTableRow key={name}>
                    <DocumentLayoutBlockTableCell primary>
                      <span className="truncate">{name}</span>
                    </DocumentLayoutBlockTableCell>
                    <DocumentLayoutBlockTableCell>
                      {status}
                    </DocumentLayoutBlockTableCell>
                    <DocumentLayoutBlockTableCell>
                      {qty}
                    </DocumentLayoutBlockTableCell>
                  </DocumentLayoutBlockTableRow>
                ))}
              </DocumentLayoutBlockTableBody>
            </DocumentLayoutBlockTable>
            <DocumentLayoutBlockFooter>
              <DocumentLayoutBlockAction>
                Open in table →
              </DocumentLayoutBlockAction>
            </DocumentLayoutBlockFooter>
          </DocumentLayoutBlock>
        </DocumentLayoutBody>
        <DocumentLayoutFoot>
          <DocumentLayoutSection
            title="Pages inside"
            count={5}
            action={
              <Button variant="ghost" size="sm">
                <Plus aria-hidden />
                Add page
              </Button>
            }
          >
            <DocumentLayoutPageList>
              <DocumentLayoutPageItem>
                <DocumentLayoutPageLink
                  icon="💺"
                  title="Seat pricing"
                  excerpt="Discounts apply from twenty seats."
                  meta="2h ago"
                  render={<a href="#seat-pricing" />}
                />
              </DocumentLayoutPageItem>
              <DocumentLayoutPageItem>
                <DocumentLayoutPageLink
                  title="Renewal calendar"
                  excerpt="Annual plans renew on the same date each year."
                  meta="Yesterday"
                  render={<a href="#renewal-calendar" />}
                />
              </DocumentLayoutPageItem>
            </DocumentLayoutPageList>
            <DocumentLayoutSectionButton>
              Show more pages
            </DocumentLayoutSectionButton>
          </DocumentLayoutSection>
        </DocumentLayoutFoot>
      </DocumentLayout>
    </Wrapper>
  );
}

/** Every block at the document's scale: long words, nested lists, a wide table, code and a picture. */
export function documentLayoutBlocks(): ReactNode {
  return (
    <Wrapper className="block p-0 py-8">
      <DocumentLayout className="px-4 sm:px-8">
        <Header />
        <DocumentLayoutBody>
          <MarkdownView typeScale="document">{EVERYTHING}</MarkdownView>
        </DocumentLayoutBody>
      </DocumentLayout>
    </Wrapper>
  );
}
