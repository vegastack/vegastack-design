// @vegastack download-01@0.205.10 sha256-jVpJ1j7nax/TxoU3ZgGR2ryhABKCMLpl6GgvcTU0zF8=

import { cn } from "@vegastack/design";
import { Kbd } from "@/components/ui/kbd";

/** Props accepted by `AppPicture`. */
export interface AppPictureProps {
  /** Whose window it draws. */
  os: "mac" | "windows";
}

/**
 * `AppPicture` — a slice of the desktop app for the hero: the morning line, what needs you, an agent
 * at work, and Quick ask over it with its shortcut. Decorative.
 *
 * @example
 * <AppPicture os="mac" />
 */
export function AppPicture({ os }: AppPictureProps) {
  const mac = os === "mac";
  return (
    <div aria-hidden className="relative w-full max-w-lg pb-5 ps-6 text-start">
      <div className="overflow-hidden rounded-block bg-background text-foreground shadow-lg">
        <div className="flex h-8 items-center gap-1.5 border-b border-border px-3">
          {mac ? (
            [0, 1, 2].map((dot) => (
              <span key={dot} className="size-2.5 rounded-capsule bg-muted" />
            ))
          ) : (
            <span className="text-xs text-muted-foreground">VegaStack</span>
          )}
        </div>
        <div className="flex h-60">
          <div className="flex w-11 shrink-0 flex-col items-center gap-3 border-e border-border pt-3">
            {[0, 1, 2, 3].map((item) => (
              <span
                key={item}
                className={cn(
                  "size-5 rounded-tile",
                  item === 0 ? "bg-state-selected" : "bg-muted",
                )}
              />
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 px-5 pt-5 text-xs text-muted-foreground">
            <span className="font-serif text-2xl text-foreground">
              Good morning
            </span>
            <span>1 thing needs you</span>
            <span className="mt-2 truncate">
              <span className="font-medium text-tag-orange-text">
                Needs you
              </span>{" "}
              · Approve 12% off the Halo quote
            </span>
            <span className="truncate">
              <span className="text-foreground">Updating Q-212</span> · Sales
              agent
            </span>
            <span className="truncate">Price list v7 · edited by Priya</span>
          </div>
        </div>
      </div>
      <div className="absolute start-0 bottom-0 flex h-11 w-72 max-w-[90%] items-center gap-2 rounded-capsule bg-raised ps-4 pe-3 text-sm text-muted-foreground shadow-md">
        <span className="min-w-0 flex-1 truncate">
          Ask anything, from any app
        </span>
        <Kbd>{mac ? "⌥ Space" : "Alt Space"}</Kbd>
      </div>
    </div>
  );
}
