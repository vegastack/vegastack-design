// @vegastack switch@0.205.10 sha256-2w+5YslY50FC6S2S6VhD5EBf6n60+qeyEIyFp8cPIW0=

"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@vegastack/design";

import { useServerLabel } from "@/lib/server-label";

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      // A11Y-16: named on the server too, before Base UI reads the label.
      {...useServerLabel(props)}
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors duration-instant ease-standard after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-y-4 aria-invalid:border-destructive data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 data-checked:bg-primary not-aria-invalid:data-unchecked:border-control-boundary data-unchecked:bg-control-boundary data-unchecked:bg-clip-padding dark:data-unchecked:bg-transparent data-checked:focus-visible:bg-none data-checked:focus-visible:bg-primary-focus data-unchecked:focus-visible:bg-transparent data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-transform duration-instant ease-standard group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] rtl:group-data-[size=default]/switch:data-checked:-translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] rtl:group-data-[size=sm]/switch:data-checked:-translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 rtl:group-data-[size=default]/switch:data-unchecked:-translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 rtl:group-data-[size=sm]/switch:data-unchecked:-translate-x-0 group-focus-visible/switch:data-unchecked:bg-control-boundary dark:data-unchecked:bg-muted-foreground dark:group-focus-visible/switch:data-unchecked:bg-muted-foreground"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
