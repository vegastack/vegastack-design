// @vegastack country-flag@0.205.10 sha256-BnskEUSFd5CMpxwnCsZ/etPum4jGeIBJ5KD5xUdX7hI=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/* ---
`CountryFlag` draws a country's flag, 3:2 at the text's cap height, from `country-flag-icons`. It
is the one file that imports that package. The flag set loads in its own chunk the first time a
flag is drawn (every flag of a country list is in it), so a page that shows no flag never loads
it; until then the flag's box holds its place. The flag is decoration: the part beside it says
the country's name or its dial code.
--- */

type FlagSet = Record<
  string,
  React.ComponentType<React.SVGProps<SVGSVGElement> & { title?: string }>
>;

let flagSet: FlagSet | null = null;
let loading: Promise<FlagSet> | null = null;

function loadFlags(): Promise<FlagSet> {
  loading ??= import("country-flag-icons/react/3x2").then((module) => {
    flagSet = module as unknown as FlagSet;
    return flagSet;
  });
  return loading;
}

/** Props accepted by `CountryFlag`. */
export interface CountryFlagProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** The country's ISO 3166-1 alpha-2 code ("IN"). */
  country: string;
}

/**
 * `CountryFlag` — a country's flag, 3:2, 12px high, hidden from assistive technology.
 *
 * @example
 * <CountryFlag country="IN" />
 */
export function CountryFlag({
  country,
  className,
  ...props
}: CountryFlagProps) {
  const [flags, setFlags] = React.useState<FlagSet | null>(flagSet);
  React.useEffect(() => {
    if (flags) return;
    let live = true;
    void loadFlags().then((loaded) => {
      if (live) setFlags(loaded);
    });
    return () => {
      live = false;
    };
  }, [flags]);
  const Flag = flags?.[country.toUpperCase()];
  return (
    <span
      data-slot="country-flag"
      data-country={country.toUpperCase()}
      aria-hidden="true"
      className={cn(
        "inline-flex aspect-3/2 h-3 shrink-0 overflow-hidden rounded-mark bg-muted",
        className,
      )}
      {...props}
    >
      {Flag ? <Flag className="size-full" /> : null}
    </span>
  );
}
