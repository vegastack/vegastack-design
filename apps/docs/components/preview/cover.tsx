"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Card } from "@/components/ui/card";
import { Cover } from "@/components/ui/cover";
import { COVER_DRAWINGS, COVER_GROUPS } from "@/components/ui/cover-art";
import { Illustration } from "@/components/ui/illustration";
import { PlaceIcon } from "@/components/ui/place-icon";

const PROJECTS = [
  { name: "Harbour office fit-out", hue: "blue" },
  { name: "Clinic retrofit, phase 2", hue: "green" },
  { name: "Museum evening lighting", hue: "orange" },
  { name: "School atrium", hue: "purple" },
  { name: "Warehouse sensors", hue: "cyan" },
  { name: "Hotel lobby", hue: "pink" },
] as const;

/** Six projects with no picture: each takes a ground of its own hue, in one of four arrangements. */
export function cover(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-2 gap-x-4 gap-y-6 bg-background sm:grid-cols-3">
      {PROJECTS.map((project) => (
        <div key={project.name} className="flex min-w-0 flex-col gap-2">
          <Cover hue={project.hue} seed={project.name} />
          <span className="text-sm font-medium">{project.name}</span>
        </div>
      ))}
    </Wrapper>
  );
}

/** The three things a cover shows: a picture, a drawing on its ground, the ground alone. */
export function coverContent(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-4 bg-background sm:grid-cols-3">
      <Cover src="/preview/landscape.svg" alt="" />
      <Cover
        hue="orange"
        seed="library"
        art={<Illustration name="sketch-library" />}
      />
      <Cover hue="magenta" seed="space" />
    </Wrapper>
  );
}

/** `shape="band"`: a strip across a card's top that fades into it and takes its corner. */
export function coverBand(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-4 bg-background sm:grid-cols-3">
      {(["green", "blue", "yellow"] as const).map((hue, i) => (
        <Card key={hue} className="relative isolate h-44 px-4 py-4">
          <Cover
            shape="band"
            hue={hue}
            seed={hue}
            className="absolute inset-x-0 top-0 -z-1"
          />
          <PlaceIcon kind="space" hue={hue} size="lg" />
          <span className="mt-auto text-sm font-medium">
            {["Installations", "Sales", "Studio"][i]}
          </span>
        </Card>
      ))}
    </Wrapper>
  );
}

const PAGES = [
  {
    title: "Orchid Clinic lighting plan",
    drawing: "blueprint",
    lines: [
      "Summary",
      "One lighting system for four floors, ready on 14 January.",
    ],
  },
  {
    title: "Offer for Orchid Clinic",
    drawing: "aurora",
    lines: [
      "What you get",
      "Light for 38 rooms, fitted and tested before you open.",
    ],
  },
  {
    title: "How we welcome new people",
    drawing: "hands",
    lines: [
      "Your first day",
      "Come at 9:30. Meera shows you around and gives you your key.",
    ],
  },
] as const;

/** `shape="strip"`: a page's cover, low, over its first lines; the card keeps its height. */
export function coverStrip(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 gap-4 bg-background sm:grid-cols-3">
      {PAGES.map((page) => (
        <div key={page.title} className="flex min-w-0 flex-col gap-2">
          <Card className="h-36 gap-1 overflow-hidden p-0">
            <Cover shape="strip" drawing={page.drawing} />
            <div className="flex flex-col gap-1 px-3 py-2">
              <span className="text-xs font-semibold">{page.lines[0]}</span>
              <span className="text-xs text-muted-foreground">
                {page.lines[1]}
              </span>
            </div>
          </Card>
          <span className="truncate text-sm font-medium">{page.title}</span>
        </div>
      ))}
    </Wrapper>
  );
}

/** Every drawing of the catalogue, in its nine groups, as a picker shows them (`shape="wide"`). */
export function coverCatalogue(): ReactNode {
  return (
    <Wrapper className="flex flex-col items-stretch gap-6 bg-background">
      {COVER_GROUPS.map((group) => (
        <section key={group.id} className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{group.label}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {COVER_DRAWINGS.filter((drawing) => drawing.group === group.id).map(
              (drawing) => (
                <Cover
                  key={drawing.name}
                  shape="wide"
                  drawing={drawing.name}
                  alt={drawing.label}
                />
              ),
            )}
          </div>
        </section>
      ))}
    </Wrapper>
  );
}
