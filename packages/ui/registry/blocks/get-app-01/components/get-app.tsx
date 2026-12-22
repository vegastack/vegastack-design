// @vegastack get-app-01@0.185.0 sha256-Phu2Vrc2fbJyusEouNti8swKSN5YhZy2WoJiNwO+N+M=

"use client";

import * as React from "react";
import { Download, Globe, Smartphone } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/components/ui/use-platform";
import { VegaStackMark } from "@/components/ui/vegastack-mark";
import { MacFragment, PhoneFragment, WebFragment } from "./app-fragments";

/**
 * Where each platform's button goes. A desktop build or a store link that isn't published yet is
 * left out: its button reads "Coming soon" and goes nowhere.
 */
export interface GetAppLinks {
  web: string;
  /** The desktop app's installers; the one for the device the page is open on is primary. */
  desktop: { mac?: string; windows?: string };
  ios?: string;
  android?: string;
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
  /** One line under the title. @default "Your workspace and its agents, on the web, on your computer and in your pocket." */
  subtitle?: React.ReactNode;
  /** The app's own install notes under the cards (checksums, an unsigned installer's steps). @default undefined */
  children?: React.ReactNode;
}

type Platform = "web" | "mac" | "windows" | "ios" | "android";

/** Which button is primary: the one for the device this page is open on. */
function useCurrentPlatform(): Platform {
  const { os, isTouch } = usePlatform();
  const [android, setAndroid] = React.useState(false);
  React.useEffect(() => {
    setAndroid(/android/i.test(navigator.userAgent));
  }, []);
  if (android) return "android";
  if (os === "mac") return isTouch ? "ios" : "mac";
  if (os === "windows") return "windows";
  return "web";
}

/** A button for a build or store link not published yet: it says so and goes nowhere. */
function ComingSoon({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <Button variant="secondary" className="flex-1" disabled>
      {icon}
      {label} · Coming soon
    </Button>
  );
}

/** One store's button: its link, or "Coming soon" when the link isn't published yet. */
function StoreButton({
  label,
  href,
  icon,
  variant,
}: {
  label: string;
  href: string | undefined;
  icon: React.ReactNode;
  variant: "default" | "secondary";
}) {
  if (!href) return <ComingSoon label={label} icon={icon} />;
  return (
    <Button
      variant={variant}
      className="flex-1"
      nativeButton={false}
      render={<a href={href} />}
    >
      {icon}
      {label}
    </Button>
  );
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
      className="flex state-layer flex-col overflow-hidden rounded-card bg-surface has-focus-visible:layer-focus"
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
      <div className="flex flex-wrap gap-2 p-3 *:min-w-fit">{actions}</div>
    </div>
  );
}

/**
 * @deprecated Use `DownloadPage` from the `download-01` block.
 *
 * `GetApp` — the download page: three equal cards, web · desktop (Mac and Windows) · phone, each a
 * real slice of the product on a toned stage, one line running through all three, and icon buttons
 * below; the button for the device this page is open on is the primary one. A build or store link
 * not published yet reads "Coming soon". `children` holds the app's own install notes.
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
  subtitle = "Your workspace and its agents, on the web, on your computer and in your pocket.",
  children,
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
              nativeButton={false}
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
            links.desktop.mac || links.desktop.windows ? (
              <>
                {links.desktop.mac ? (
                  <Button
                    variant={variant("mac")}
                    className="flex-1"
                    nativeButton={false}
                    render={<a href={links.desktop.mac} />}
                  >
                    <Download />
                    Mac
                  </Button>
                ) : null}
                {links.desktop.windows ? (
                  <Button
                    variant={variant("windows")}
                    className="flex-1"
                    nativeButton={false}
                    render={<a href={links.desktop.windows} />}
                  >
                    <Download />
                    Windows
                  </Button>
                ) : null}
              </>
            ) : (
              <ComingSoon label="Desktop app" icon={<Download />} />
            )
          }
        >
          <MacFragment />
        </PlatformCard>
        <PlatformCard
          place={2}
          actions={
            <>
              <StoreButton
                label="iOS"
                href={links.ios}
                icon={icons?.ios ?? <Smartphone />}
                variant={variant("ios")}
              />
              <StoreButton
                label="Android"
                href={links.android}
                icon={icons?.android ?? <Smartphone />}
                variant={variant("android")}
              />
            </>
          }
        >
          <PhoneFragment qrValue={qrValue} />
        </PlatformCard>
      </div>
      {children != null ? (
        <div
          data-slot="get-app-notes"
          className="w-full max-w-md text-sm text-muted-foreground @3xl/get-app:max-w-5xl"
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}
