// @vegastack slider@0.205.10 sha256-pRTxg0RooPesL/TPQ+UkfIZlGTVuSpWuM19wMxr1r1o=

import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "@vegastack/design";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderPrimitive.Root.Props) {
  /*
   * A11Y-16 — Base UI's Slider keeps the real control in a visually hidden `<input type="range">`
   * INSIDE each thumb, and an `aria-label` on the root lands on a `<div>` with no role. Upstream's
   * file forwards neither, so every slider it ships is a nameless `role="slider"`: axe reports
   * `label` (critical) and a screen reader announces "slider" with no subject. `getAriaLabel` is
   * the only prop Base UI forwards to that input, so the root's label travels through it.
   * `aria-valuetext` is the same defect: on the root it lands on the `role="group"` `<div>`, where
   * the attribute is not allowed (axe `aria-allowed-attr`, critical) and the readable value is
   * lost, so it travels to each thumb's input through `getAriaValueText`.
   */
  const { "aria-valuetext": valueText, ...rootProps } = props;
  const thumbLabel = props["aria-label"];

  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max];

  const slider = (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...rootProps}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-state-tile select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            getAriaLabel={thumbLabel ? () => thumbLabel : undefined}
            getAriaValueText={valueText ? () => valueText : undefined}
            className="relative block size-3 shrink-0 rounded-full border border-ring bg-white transition-[color,box-shadow] select-none after:absolute after:-inset-2 disabled:opacity-50"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );

  /*
   * LAY-30 — Base UI positions an edge-aligned thumb from the direction in its own context, not the
   * DOM's: a `dir="rtl"` slider with no `DirectionProvider` above it laid its thumb out as LTR
   * (`translate: -50%` from the inline start), one thumb-width (12px) off its fill, and its arrow
   * keys ran backwards. A slider that states its own `dir` tells Base UI too.
   */
  return props.dir === "rtl" || props.dir === "ltr" ? (
    <DirectionProvider direction={props.dir}>{slider}</DirectionProvider>
  ) : (
    slider
  );
}

export { Slider };
