// @vegastack get-app-01@0.173.2 sha256-jlle4PPO5ugR3aZAK/edNCs9eD+hOTu833CPDHIhCXM=

"use client";

import * as React from "react";
import { Download, Globe, Smartphone } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/components/ui/use-platform";
import { VegaStackMark } from "@/components/ui/vegastack-mark";
import { MacFragment, PhoneFragment, WebFragment } from "./app-fragments";

/** Where each platform's button goes. */
export interface GetAppLinks {
  web: string;
  mac: string;
  ios: string;
  android: string;
}

/** Props accepted by `GetApp`. */
export interface GetAppProps {
  /** Each platform's link. */
  links: GetAppLinks;
  /** What the phone card's QR code opens (a page that sends each phone to its store). */
  qrValue: string;
  /** The web app's address, shown in the web card's URL bar ("vegastack.com"); keep it short so it fits the narrowest card. */
  webAddress: string;
  /**
   * The store marks on the iOS and Android buttons (`<BrandIcon icon={apple} />` from
   * `@vegastack/design/icons`). @default a phone glyph
   */
  icons?: { ios?: React.ReactNode; android?: React.ReactNode };
  /** The page title. @default "Get VegaStack" */
  title?: React.ReactNode;
  /** One line under the title. @default "Your workspace and its agents, on the web, on your Mac and in your pocket." */
  subtitle?: React.ReactNode;
}

type Platform = "web" | "mac" | "ios" | "android";

/** Which button is primary: the one for the device this page is open on. */
function useCurrentPlatform(): Platform {
  const { os, isTouch } = usePlatform();
  const [android, setAndroid] = React.useState(false);
  React.useEffect(() => {
    setAndroid(/android/i.test(navigator.userAgent));
  }, []);
  if (android) return "android";
  if (os === "mac") return isTouch ? "ios" : "mac";
  return "web";
}

/** One platform: a toned stage with the product on it, and its buttons below. */
function PlatformCard({
  place,
  children,
  actions,
}: {
  place: 0 | 1 | 2;
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <div
      data-slot="get-app-card"
      data-surface=""
      className="group/get-app flex flex-col overflow-hidden rounded-card bg-surface"
    >
      <div className="surface-grain stage-tone relative flex h-56 items-end justify-center overflow-hidden px-4">
        {/* One line through all three stages: each card shows its third of it. */}
        <span
          aria-hidden="true"
          className={cn(
            "thread-line absolute inset-y-0 w-[calc(300%+var(--spacing)*8)] @max-3xl/get-app:hidden",
            place === 0 && "start-0",
            place === 1 && "-start-[calc(100%+var(--spacing)*4)]",
            place === 2 && "-start-[calc(200%+var(--spacing)*8)]",
          )}
        />
        <div
          aria-hidden="true"
          className="relative flex w-full translate-y-2 justify-center"
        >
          {children}
        </div>
      </div>
      <div className="flex gap-2 p-3">{actions}</div>
    </div>
  );
}

/**
 * `GetApp` — the download page: three equal cards, web · Mac · phone, each a real slice of the
 * product on a toned stage, one line running through all three, and icon buttons below; the
 * button for the device this page is open on is the primary one.
 *
 * @example
 * <GetApp webAddress="vegastack.com" qrValue="https://vegastack.com/get" links={links} />
 */
export function GetApp({
  links,
  qrValue,
  webAddress,
  icons,
  title = "Get VegaStack",
  subtitle = "Your workspace and its agents, on the web, on your Mac and in your pocket.",
}: GetAppProps) {
  const current = useCurrentPlatform();
  const variant = (platform: Platform) =>
    current === platform ? "default" : "secondary";
  return (
    <section className="@container/get-app flex w-full flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-icon bg-primary text-primary-foreground shadow-sm">
          <VegaStackMark />
        </span>
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="max-w-md text-base text-balance text-muted-foreground">
          {subtitle}
        </p>
      </div>
      <div className="grid w-full max-w-md grid-cols-1 gap-4 @3xl/get-app:max-w-5xl @3xl/get-app:grid-cols-3">
        <PlatformCard
          place={0}
          actions={
            <Button
              variant={variant("web")}
              className="flex-1"
              render={<a href={links.web} />}
            >
              <Globe />
              Continue on the web
            </Button>
          }
        >
          <WebFragment url={webAddress} />
        </PlatformCard>
        <PlatformCard
          place={1}
          actions={
            <Button
              variant={variant("mac")}
              className="flex-1"
              render={<a href={links.mac} />}
            >
              <Download />
              Download for Mac
            </Button>
          }
        >
          <MacFragment />
        </PlatformCard>
        <PlatformCard
          place={2}
          actions={
            <>
              <Button
                variant={variant("ios")}
                className="flex-1"
                render={<a href={links.ios} />}
              >
                {icons?.ios ?? <Smartphone />}
                iOS
              </Button>
              <Button
                variant={variant("android")}
                className="flex-1"
                render={<a href={links.android} />}
              >
                {icons?.android ?? <Smartphone />}
                Android
              </Button>
            </>
          }
        >
          <PhoneFragment qrValue={qrValue} />
        </PlatformCard>
      </div>
    </section>
  );
}
