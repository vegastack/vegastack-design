"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  DeckPresenter,
  DeckPreview,
  DeckSlideFace,
  type DeckSlide,
} from "@/components/ui/deck-preview";

/** A deck as the host read it: each slide's title and lines. */
export const DECK_SLIDES: DeckSlide[] = [
  {
    title: "Lobby lighting refresh",
    lines: ["Proposal for Harbour House · Q3 2026"],
  },
  {
    title: "What we found on site",
    lines: [
      "Ceiling at 4.2 m, so pendants need 1.2 m drops",
      "Daylight from the east wall until 11:00",
      "Two circuits share one dimmer today",
    ],
  },
  {
    title: "Recommended fittings",
    lines: [
      "12 × Nova pendant, 3000 K, 2,400 lm",
      "6 × Arc wall washer for the east wall",
      "DALI dimming on both circuits",
    ],
  },
  {
    title: "Cost and timeline",
    lines: ["Fittings ₹4.8 L · install ₹1.1 L", "Two weeks, after hours"],
  },
  { title: "Next steps", lines: ["Sign off by 30 Dec", "Order on 2 Jan"] },
  { title: "Appendix: lux readings", lines: ["Reception 180 lx → 320 lx"] },
  { title: "Appendix: product sheets", lines: ["Nova, Arc"] },
  { title: "Thank you", lines: ["Questions to Priya Shah"] },
];

/** Pictures the host rendered from the deck's pages, instead of their words. */
const PICTURE_SLIDES: DeckSlide[] = [
  {
    title: "River delta, from above",
    image: { src: "/preview/cover-river-delta.webp" },
  },
  { title: "The site at dusk", image: { src: "/preview/landscape.svg" } },
  { title: "Fittings", lines: ["Nova pendant", "Arc wall washer"] },
];

/** A deck an agent made: the cover, the other slides as thumbnails, Present first. */
export function deckPreview(): ReactNode {
  const [opened, setOpened] = useState<number | null>(null);
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex max-w-180 flex-col gap-3">
        <DeckPreview
          name="Lobby lighting refresh.pptx"
          slides={DECK_SLIDES}
          downloadHref="#download"
          onOpen={setOpened}
          actions={
            <Button size="sm" variant="ghost">
              Save to Library
            </Button>
          }
        />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {opened === null ? "" : `Open the viewer at slide ${opened + 1}`}
        </p>
      </div>
    </Wrapper>
  );
}

/** While the host reads the deck: the cover is a skeleton and Present waits. */
export function deckPreviewLoading(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="max-w-180">
        <DeckPreview
          name="Board update.pptx"
          slides={null}
          downloadHref="#download"
          onOpen={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** Slides the host rendered as pictures, beside one it read as words. */
export function deckPreviewPictures(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="max-w-180">
        <DeckPreview
          name="Site survey.pptx"
          slides={PICTURE_SLIDES}
          downloadHref="#download"
          onOpen={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** One slide face at three widths: its type steps with its own width. */
export function deckPreviewFaces(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="w-28">
          <DeckSlideFace slide={DECK_SLIDES[1]!} />
        </div>
        <div className="w-72">
          <DeckSlideFace slide={DECK_SLIDES[1]!} />
        </div>
        <div className="w-full max-w-xl">
          <DeckSlideFace slide={DECK_SLIDES[0]!} cover />
        </div>
      </div>
    </Wrapper>
  );
}

/** Present on its own: a slide at a time, full screen; the keys a presentation takes. */
export function deckPreviewPresent(): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <Wrapper>
      <Button onClick={() => setOpen(true)}>Present from slide 2</Button>
      <DeckPresenter
        slides={DECK_SLIDES}
        name="Lobby lighting refresh.pptx"
        open={open}
        onOpenChange={setOpen}
        startAt={1}
      />
    </Wrapper>
  );
}
