"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { ImagePlus } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { ImageTile, ImageTileGroup } from "@/components/ui/image-tile";

const svg = (body: string, w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' width='${w}' height='${h}' font-family='sans-serif'>${body}</svg>`,
  )}`;

/** A task list as someone would capture it: wide, and told by its top left. */
const SCREENSHOT = svg(
  `<rect width='640' height='360' fill='rgb(255 255 255)'/><text x='24' y='44' font-size='24' font-weight='700' fill='rgb(23 23 23)'>Tasks</text>${[
    "Orchid Hotels: lobby samples",
    "Send the revised quote",
    "Check the pantry fittings",
    "Book the site visit",
    "Close last month's items",
  ]
    .map(
      (t, i) =>
        `<path d='M24 ${72 + i * 52}H616' stroke='rgb(229 229 229)'/><text x='24' y='${105 + i * 52}' font-size='17' fill='rgb(64 64 64)'>${t}</text>`,
    )
    .join("")}`,
  640,
  360,
);

const LOBBY = svg(
  `<rect width='400' height='300' fill='rgb(120 113 108)'/><rect y='210' width='400' height='90' fill='rgb(87 83 78)'/>${[90, 200, 310].map((x) => `<path d='M${x} 0V52' stroke='rgb(41 37 36)' stroke-width='3'/><path d='M${x - 26} 78L${x} 50L${x + 26} 78Z' fill='rgb(41 37 36)'/><path d='M${x - 22} 80L${x - 60} 236H${x + 60}L${x + 22} 80Z' fill='rgb(253 224 171)' opacity='.38'/>`).join("")}<rect x='120' y='178' width='160' height='58' rx='8' fill='rgb(68 64 60)'/>`,
  400,
  300,
);

const FITTING = svg(
  `<rect width='300' height='400' fill='rgb(214 211 209)'/><circle cx='150' cy='190' r='96' fill='rgb(250 250 249)'/><circle cx='150' cy='190' r='70' fill='rgb(68 64 60)'/><circle cx='150' cy='190' r='46' fill='rgb(254 243 199)'/>`,
  300,
  400,
);

const IMAGES = [
  {
    id: "shot",
    src: SCREENSHOT,
    alt: "Screenshot of the page you were on",
    remove: "Remove screenshot",
    position: "left top",
  },
  { id: "1", src: LOBBY, alt: "Image 1", remove: "Remove image 1" },
  { id: "2", src: FITTING, alt: "Image 2", remove: "Remove image 2" },
];

/** A report's images: press ✕ and focus goes to the next one, then to Add image. */
export function imageTile(): ReactNode {
  const [images, setImages] = React.useState(IMAGES);
  const add = React.useRef<HTMLButtonElement>(null);
  return (
    <Wrapper className="items-stretch bg-background">
      <Field className="mx-auto w-full max-w-md">
        <FieldLabel>Screenshot and images</FieldLabel>
        {images.length ? (
          <ImageTileGroup
            aria-label="Images to send"
            finalFocus={() => add.current}
          >
            {images.map((image) => (
              <ImageTile
                key={image.id}
                src={image.src}
                alt={image.alt}
                position={image.position}
                removeLabel={image.remove}
                onRemove={() =>
                  setImages((all) => all.filter((i) => i.id !== image.id))
                }
              />
            ))}
          </ImageTileGroup>
        ) : null}
        <div>
          <Button
            ref={add}
            variant="outline"
            size="sm"
            onClick={() => setImages(IMAGES)}
          >
            <ImagePlus aria-hidden />
            Add image
          </Button>
        </div>
      </Field>
    </Wrapper>
  );
}

/** While the form sends, and an image that didn't load. */
export function imageTileStates(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <ImageTileGroup aria-label="Images to send">
        <ImageTile
          src={LOBBY}
          alt="Image 1"
          removeLabel="Remove image 1"
          onRemove={() => {}}
          disabled
        />
        <ImageTile
          src="data:image/png;base64,broken"
          alt="Image 2"
          removeLabel="Remove image 2"
          onRemove={() => {}}
        />
      </ImageTileGroup>
    </Wrapper>
  );
}
