"use client";

import type { ReactNode } from "react";
import { Bot, Calendar, ListChecks, Mail, Package, Users } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  IconTile,
  type IconTileSize,
  type TagHue,
} from "@/components/ui/icon-tile";

const HUES: TagHue[] = [
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
  "gray",
];

/** A tag hue per record type, a quiet neutral tile and the accent. */
export function iconTile(): ReactNode {
  return (
    <Wrapper>
      <IconTile icon={<ListChecks />} tone="green" label="Task" />
      <IconTile icon={<Calendar />} tone="blue" label="Meeting" />
      <IconTile icon={<Users />} tone="purple" label="Contact" />
      <IconTile icon={<Package />} tone="orange" label="Product" />
      <IconTile icon={<Mail />} tone="neutral" label="Email" />
      <IconTile icon={<Bot />} tone="accent" label="Agent" />
    </Wrapper>
  );
}

/** Every tag hue. */
export function iconTileHues(): ReactNode {
  return (
    <Wrapper>
      {HUES.map((hue) => (
        <IconTile key={hue} icon={<ListChecks />} tone={hue} label={hue} />
      ))}
    </Wrapper>
  );
}

const SIZES: IconTileSize[] = [18, 20, 24, 28, 32, 36, 40, 44];

/** The eight sizes: the corner and the glyph grow with the tile. */
export function iconTileSizes(): ReactNode {
  return (
    <Wrapper className="items-end">
      {SIZES.map((size) => (
        <IconTile key={size} icon={<Calendar />} tone="blue" size={size} />
      ))}
    </Wrapper>
  );
}

/** A letter instead of a glyph: a monogram. */
export function iconTileMonogram(): ReactNode {
  return (
    <Wrapper>
      <IconTile icon="H" tone="orange" size={24} />
      <IconTile icon="H" tone="orange" size={32} />
      <IconTile icon="H" tone="orange" size={44} />
    </Wrapper>
  );
}
