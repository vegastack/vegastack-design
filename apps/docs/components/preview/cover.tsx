"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Card } from "@/components/ui/card";
import { Cover } from "@/components/ui/cover";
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
          <span className="line-clamp-2 text-sm font-medium">
            {project.name}
          </span>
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
