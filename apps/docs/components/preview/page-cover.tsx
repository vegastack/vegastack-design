"use client";

import { useState, type ReactNode } from "react";
import { ImageIcon, ImageOff, Shuffle } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  COVER_DRAWINGS,
  coverDrawing,
  type CoverDrawingName,
} from "@/components/ui/cover-art";
import { PageCover, PageCoverAction } from "@/components/ui/page-cover";

/** The words under every cover here. */
function PageTop() {
  return (
    <>
      <h1 className="font-serif text-reading-title">
        Orchid Clinic lighting plan
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Owner Asha Rao · Edited now
      </p>
    </>
  );
}

const FITTING: CoverDrawingName[] = ["blueprint", "lamps", "site", "dusk"];

/** Point at the cover: change it, shuffle through what fits the page, take it away and get it back. */
export function pageCover(): ReactNode {
  const [drawing, setDrawing] = useState<CoverDrawingName | null>("blueprint");
  const next = (list: readonly CoverDrawingName[]) =>
    setDrawing(
      (now) => list[(now ? list.indexOf(now) + 1 : 0) % list.length] ?? null,
    );
  return (
    <Wrapper className="block min-h-96 bg-background">
      <div className="mx-auto max-w-160">
        <PageCover
          drawing={drawing}
          actions={
            <>
              <PageCoverAction
                onClick={() => next(COVER_DRAWINGS.map(({ name }) => name))}
              >
                <ImageIcon /> Change
              </PageCoverAction>
              <PageCoverAction onClick={() => next(FITTING)}>
                <Shuffle /> Shuffle
              </PageCoverAction>
              <PageCoverAction onClick={() => setDrawing(null)}>
                <ImageOff /> Remove
              </PageCoverAction>
            </>
          }
        />
        <PageTop />
        {drawing ? null : (
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => setDrawing("blueprint")}
          >
            <ImageIcon /> Add cover
          </Button>
        )}
      </div>
    </Wrapper>
  );
}

/** `arrive`: a page that gets its cover as it is made plays the opening. Play it again below. */
export function pageCoverArrive(): ReactNode {
  const [run, setRun] = useState(0);
  return (
    <Wrapper className="block min-h-96 bg-background">
      <div className="mx-auto max-w-160">
        <PageCover key={run} arrive drawing="arches" />
        <PageTop />
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setRun((n) => n + 1)}
        >
          Play it again
        </Button>
      </div>
    </Wrapper>
  );
}

/** The person's own picture, cropped to its middle like a drawing. */
export function pageCoverOwn(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto max-w-160">
        <PageCover src="/preview/landscape.svg" alt="Hills at sunrise" />
        <PageTop />
      </div>
    </Wrapper>
  );
}

/** `shape="bleed"` runs behind a phone's clock, which takes its colour from the drawing's `tone`. */
export function pageCoverTone(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-6 bg-background sm:grid-cols-2">
      {(["citrus", "dusk"] as const).map((name) => (
        <div
          key={name}
          className="relative mx-auto w-full max-w-97.5 overflow-hidden rounded-overlay border border-border"
        >
          <PageCover shape="bleed" drawing={name} />
          <span
            data-tone={coverDrawing(name)?.tone}
            className="absolute start-6 top-4 text-sm font-semibold text-black data-[tone=dark]:text-white"
          >
            9:41
          </span>
          <div className="px-5 pb-6">
            <PageTop />
          </div>
        </div>
      ))}
    </Wrapper>
  );
}

/** A full-width page: the band stops growing at 260px and shows the drawing's middle. */
export function pageCoverWide(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <PageCover drawing="mist" />
      <PageTop />
    </Wrapper>
  );
}
