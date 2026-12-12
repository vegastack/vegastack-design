// @vegastack tooltip@0.165.1 sha256-stY6SKc4Auw79pPiRUeLAmIuQej5mXCXRF+hVuWW848=

"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";

import { Kbd, KbdGroup } from "@/components/ui/kbd";

// The parts this file draws, named once at module scope. React Compiler copies a namespace a
// component reads into a local (`const t = TooltipPrimitive`), and a namespace that escapes like
// that keeps all of Base UI's tooltip (Arrow, Viewport) in every bundle; a top-level member read
// stays tree-shakeable.
const TooltipProviderPart = TooltipPrimitive.Provider;
const TooltipRoot = TooltipPrimitive.Root;
const TooltipTriggerPart = TooltipPrimitive.Trigger;
const TooltipPortal = TooltipPrimitive.Portal;
const TooltipPositioner = TooltipPrimitive.Positioner;
const TooltipPopup = TooltipPrimitive.Popup;

function TooltipProvider({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipProviderPart
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  );
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipRoot data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipTriggerPart data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  container,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  shortcut,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > &
  Pick<TooltipPrimitive.Portal.Props, "container"> & {
    /**
     * OVL-24: the action's keyboard shortcut, drawn after the text as `Kbd` — one key ("R") or a
     * chord in order (`["⌘", "K"]`).
     * @default undefined
     */
    shortcut?: string | readonly string[];
  }) {
  const keys = shortcut === undefined ? [] : [shortcut].flat();
  const themeScope = useInternalThemeScope();

  return (
    <TooltipPortal container={container}>
      <TooltipPositioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className={cn("isolate z-50", themeScope)}
      >
        <TooltipPopup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-item border border-popover-border surface-popup bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md has-data-[slot=kbd]:pe-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-inline data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        >
          {children}
          {keys.length ? (
            <KbdGroup data-slot="tooltip-shortcut" className="ms-auto">
              {keys.map((key, index) => (
                <Kbd key={index}>{key}</Kbd>
              ))}
            </KbdGroup>
          ) : null}
        </TooltipPopup>
      </TooltipPositioner>
    </TooltipPortal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
