import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "./carousel";

const SLIDES = [1, 2, 3, 4, 5];

/**
 * This lane compiles no Tailwind, so `basis-full`, `flex` and `overflow-hidden` are inert and Embla
 * measures a zero-width viewport. Every fixture therefore pins the geometry inline — the viewport
 * width, the track's flex direction and each slide's basis — so the engine has real numbers to snap
 * against and `canScrollNext` means what it says.
 */
function Slides({ count = SLIDES.length }: { count?: number }) {
  return (
    <CarouselContent style={{ display: "flex", flexDirection: "row" }}>
      {Array.from({ length: count }, (_, index) => (
        <CarouselItem
          key={index}
          style={{ flex: "0 0 100%", minWidth: 0, height: 80 }}
        >
          <div>{index + 1}</div>
        </CarouselItem>
      ))}
    </CarouselContent>
  );
}

function Subject({
  children,
  ...props
}: React.ComponentProps<typeof Carousel>) {
  return (
    <div style={{ width: 240, padding: 48 }}>
      <Carousel aria-label="Example gallery" {...props}>
        {children ?? (
          <>
            <Slides />
            <CarouselPrevious />
            <CarouselNext />
          </>
        )}
      </Carousel>
    </div>
  );
}

/** Embla settles asynchronously; read the engine's own index rather than a wall-clock wait. */
async function expectSelected(api: CarouselApi, index: number) {
  await expect.poll(() => api?.selectedScrollSnap()).toBe(index);
}

test("the next arrow scrolls the track and the previous arrow brings it back (Usage)", async () => {
  let api: CarouselApi;
  const screen = await render(
    <Subject
      setApi={(value) => {
        api = value;
      }}
    />,
  );
  await expect.poll(() => api?.selectedScrollSnap()).toBe(0);
  await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
  await expectSelected(api!, 1);
  await userEvent.click(screen.getByRole("button", { name: "Previous slide" }));
  await expectSelected(api!, 0);
});

test("arrow keys scroll the track from anywhere inside the carousel (Usage)", async () => {
  let api: CarouselApi;
  const screen = await render(
    <Subject
      setApi={(value) => {
        api = value;
      }}
    />,
  );
  await expect.poll(() => api?.selectedScrollSnap()).toBe(0);
  const previous = screen
    .getByRole("button", { name: "Previous slide" })
    .element() as HTMLElement;
  previous.focus();
  await userEvent.keyboard("{ArrowRight}");
  await expectSelected(api!, 1);
  await userEvent.keyboard("{ArrowLeft}");
  await expectSelected(api!, 0);
});

test("plugins receive the engine instance and are torn down with it (Plugins)", async () => {
  const calls: string[] = [];
  let reported = -1;
  function reporter() {
    let detach: (() => void) | undefined;
    return {
      name: "reporter",
      options: {},
      init(embla: NonNullable<CarouselApi>) {
        calls.push("init");
        const emit = () => {
          reported = embla.selectedScrollSnap();
        };
        emit();
        embla.on("select", emit);
        detach = () => embla.off("select", emit);
      },
      destroy() {
        calls.push("destroy");
        detach?.();
      },
    };
  }
  const plugin = reporter();
  const screen = await render(<Subject plugins={[plugin]} />);
  // `init` runs once, with the engine, at mount.
  await expect.poll(() => calls).toEqual(["init"]);
  expect(reported).toBe(0);
  // The plugin's own subscription tracks the engine.
  await userEvent.click(screen.getByRole("button", { name: "Next slide" }));
  await expect.poll(() => reported).toBe(1);
  // And Embla tears it down when the carousel unmounts.
  await screen.unmount();
  await expect.poll(() => calls).toEqual(["init", "destroy"]);
});
