// @vegastack get-app-01@0.173.2 sha256-rWiv+12RHPpcipQPixwbspTtnGn/xMx9zUMjVVK01Tc=

import { ArrowUp, Plus, Search } from "lucide-react";
import { cn } from "@vegastack/design";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { QrCode } from "@/components/ui/qr-code";
import { VegaStackMark } from "@/components/ui/vegastack-mark";

/**
 * A fragment of the product, on its card's stage: `raised` with one shadow, and on the card's
 * hover it lifts 6px with a deeper shadow while the card and the stage stay put.
 */
const FRAGMENT =
  "bg-raised text-start text-foreground shadow-md transition-[translate,box-shadow] duration-state ease-standard group-hover/get-app:-translate-y-1.5 group-hover/get-app:shadow-lg group-has-[:focus-visible]/get-app:-translate-y-1.5";

/** The composer as it appears in the product, small. */
function Composer({ text }: { text: string }) {
  return (
    <div className="flex h-9 items-center gap-2 rounded-capsule border border-border bg-background ps-2.5 pe-1">
      <Plus aria-hidden className="size-3.5 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
        {text}
      </span>
      <span className="flex size-6 items-center justify-center rounded-capsule bg-primary text-primary-foreground">
        <ArrowUp aria-hidden className="size-3.5" />
      </span>
    </div>
  );
}

/**
 * The web app: the URL bar over Home's greeting and prompt.
 *
 * @example
 * <WebFragment url="app.vegastack.com" />
 */
export function WebFragment({ url }: { url: string }) {
  return (
    <div className={cn("w-[86%] overflow-hidden rounded-t-card", FRAGMENT)}>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <span className="flex gap-1">
          <span className="size-2 rounded-capsule bg-state-tile" />
          <span className="size-2 rounded-capsule bg-state-tile" />
          <span className="size-2 rounded-capsule bg-state-tile" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-capsule bg-state-tile px-2.5 py-1 text-xs text-muted-foreground">
          <Search aria-hidden className="size-3" />
          <span className="truncate">{url}</span>
        </span>
      </div>
      <div className="flex flex-col gap-3 px-4 pt-4 pb-8">
        <span className="text-sm font-semibold">Good morning</span>
        <Composer text="Ask anything…" />
      </div>
    </div>
  );
}

/**
 * The Mac app: the Quick ask panel with its shortcut, and a call being recorded.
 *
 * @example
 * <MacFragment />
 */
export function MacFragment() {
  return (
    <div className="relative w-[86%]">
      <span className="absolute -top-3 end-3 z-10 flex items-center gap-1.5 rounded-capsule bg-raised px-2.5 py-1 text-xs font-medium text-foreground tabular-nums shadow-md transition-[translate] duration-state ease-standard group-hover/get-app:-translate-y-2.5">
        <span className="size-1.5 rounded-capsule bg-destructive" />
        Recording · 02:14
      </span>
      <div
        className={cn(
          "flex flex-col gap-3 rounded-t-overlay px-4 pt-5 pb-8",
          FRAGMENT,
        )}
      >
        <div className="flex items-center gap-2">
          <VegaStackMark />
          <span className="text-sm font-semibold">Quick ask</span>
        </div>
        <Composer text="Summarise this call" />
        <span className="flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
          <KbdGroup>
            <Kbd>⌥</Kbd>
            <Kbd>Space</Kbd>
          </KbdGroup>
          to ask
        </span>
      </div>
    </div>
  );
}

/**
 * The phone: a phone-shaped card holding the QR code to scan.
 *
 * @example
 * <PhoneFragment qrValue="https://vegastack.com/get" />
 */
export function PhoneFragment({ qrValue }: { qrValue: string }) {
  return (
    <div
      className={cn(
        "flex w-44 flex-col items-center gap-2 rounded-t-bubble px-4 pt-3 pb-6",
        FRAGMENT,
      )}
    >
      <span className="h-1 w-10 rounded-capsule bg-state-tile" />
      <div className="mt-1 rounded-tile bg-white p-2">
        <QrCode
          value={qrValue}
          label="Get the app on your phone"
          className="size-24 text-black"
        />
      </div>
      <span className="text-xs text-muted-foreground">
        Scan with your camera
      </span>
    </div>
  );
}
