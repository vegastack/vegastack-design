// @vegastack download-01@0.205.10 sha256-jVpJ1j7nax/TxoU3ZgGR2ryhABKCMLpl6GgvcTU0zF8=

import type * as React from "react";
import { cn } from "@vegastack/design";
import { HeroSurface } from "@/components/ui/hero-surface";
import { QrCode } from "@/components/ui/qr-code";

/** Props accepted by `PlatformRow`. */
export interface PlatformRowProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The platform's glyph. */
  icon: React.ReactNode;
  /** The platform ("Mac", "On the web"). */
  name: string;
  /** This is the visitor's own computer: "· this computer" follows the name. @default false */
  here?: boolean;
  /** What it needs, and its size ("macOS 14.2 or later · 148 MB"). @default undefined */
  meta?: React.ReactNode;
  /** Its one action, a small `Button`. */
  action: React.ReactNode;
}

/**
 * `PlatformRow` — one platform: its glyph, its name, what it needs, and its download.
 *
 * @example
 * <PlatformRow icon={<Globe />} name="On the web" meta="Nothing to install" action={<Button size="sm">Continue on the web</Button>} />
 */
export function PlatformRow({
  icon,
  name,
  here = false,
  meta,
  action,
  className,
  ...props
}: PlatformRowProps) {
  return (
    <div
      data-slot="platform-row"
      data-divided=""
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-icon border border-border bg-background [&_svg]:size-4.5"
      >
        {icon}
      </span>
      <div className="row-divider flex min-h-14 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2.5">
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-medium">
            {name}
            {here ? (
              <span className="font-normal text-muted-foreground">
                {" "}
                · this computer
              </span>
            ) : null}
          </span>
          {meta != null ? (
            <span className="text-xs text-muted-foreground">{meta}</span>
          ) : null}
        </span>
        {action}
      </div>
    </div>
  );
}

/** Props accepted by `DownloadPage`. */
export interface DownloadPageProps {
  /** The page's title. @default "Get VegaStack" */
  title?: React.ReactNode;
  /** What the app on the visitor's platform does for them. */
  description: React.ReactNode;
  /** The visitor's platform's one large download (a large pill `Button`, a store badge). */
  download: React.ReactNode;
  /** Version, system needs and size, under the download. @default undefined */
  meta?: React.ReactNode;
  /** The hero's picture (`AppPicture`); hidden when the page is narrow. @default undefined */
  hero?: React.ReactNode;
  /** The computer card's rows, the visitor's own platform marked `here`. */
  platforms: readonly PlatformRowProps[];
  /** What the phone card's QR code opens, and the short address shown when signed out. */
  qr: { url: string; shortLink: string };
  /** The phone card's store buttons. @default undefined */
  stores?: React.ReactNode;
  /**
   * The visitor is signed in, so the page may email them the link (`emailLink`). Signed out it
   * shows the short link instead.
   */
  signedIn: boolean;
  /** `EmailLink`, shown when `signedIn`. @default undefined */
  emailLink?: React.ReactNode;
  /** The page's last line: release notes, checksums. @default undefined */
  children?: React.ReactNode;
}

/** One of the two cards. */
function DownloadCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      data-surface=""
      className="surface-grain relative isolate overflow-hidden rounded-card bg-surface px-6 py-5"
    >
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}

/**
 * `DownloadPage` — the public download page: a moving hero that leads with the visitor's platform
 * and its one large button, then every platform on two cards, with a QR code and a link by email for
 * the other device. The server decides the platform, so nothing changes after the first paint.
 *
 * @example
 * <DownloadPage
 *   description="Ask from any app, record calls without a bot joining, and answer what needs you."
 *   download={<Button size="lg" shape="pill">Download for Mac</Button>}
 *   hero={<AppPicture os="mac" />}
 *   platforms={platforms}
 *   qr={{ url: "https://vegastack.com/download/phone", shortLink: "vegastack.com/download/phone" }}
 *   signedIn={false}
 * />
 */
export function DownloadPage({
  title = "Get VegaStack",
  description,
  download,
  meta,
  hero,
  platforms,
  qr,
  stores,
  signedIn,
  emailLink,
  children,
}: DownloadPageProps) {
  return (
    <div
      data-slot="download-page"
      className="@container/download mx-auto flex w-full max-w-(--container-page) flex-col gap-6"
    >
      <HeroSurface
        render={<section />}
        className="overflow-hidden rounded-overlay px-6 py-8 @3xl/download:px-12 @3xl/download:py-14"
      >
        <div className="grid items-center gap-12 @3xl/download:grid-cols-2">
          <div className="flex min-w-0 flex-col items-start">
            <h1 className="font-serif text-4xl text-balance @3xl/download:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-prose text-base text-pretty text-hero-ink-muted">
              {description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {download}
              <a
                href="#platforms"
                className="text-sm underline-offset-4 hover:underline"
              >
                Other platforms
              </a>
            </div>
            {meta != null ? (
              <p className="mt-3 text-xs text-hero-ink-muted">{meta}</p>
            ) : null}
          </div>
          {hero != null ? (
            <div className="hidden min-w-0 justify-end @3xl/download:flex">
              {hero}
            </div>
          ) : null}
        </div>
      </HeroSurface>
      <div
        id="platforms"
        className="grid scroll-mt-6 items-start gap-6 @3xl/download:grid-cols-2"
      >
        <DownloadCard title="On your computer">
          {platforms.map((platform) => (
            <PlatformRow key={platform.name} {...platform} />
          ))}
        </DownloadCard>
        <DownloadCard title="On your phone">
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <div className="shrink-0 rounded-block bg-white p-2.5">
              <QrCode
                value={qr.url}
                label="Get the phone app"
                className="size-26 text-black"
              />
            </div>
            <div className="flex min-w-48 flex-1 flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                Scan with your phone&apos;s camera. It opens the App Store or
                Google Play for you.
              </p>
              {stores != null ? (
                <div className="flex flex-wrap gap-2">{stores}</div>
              ) : null}
            </div>
          </div>
          <div className="mt-4 border-t border-border pt-4">
            {signedIn && emailLink != null ? (
              <>
                <p className="mb-2 text-sm text-muted-foreground">
                  Can&apos;t scan it? Email yourself the link.
                </p>
                {emailLink}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Can&apos;t scan it? Open{" "}
                <a
                  href={qr.url}
                  className="wrap-anywhere text-foreground underline underline-offset-4"
                >
                  {qr.shortLink}
                </a>{" "}
                on your phone.
              </p>
            )}
          </div>
        </DownloadCard>
      </div>
      {children != null ? (
        <div
          data-slot="download-page-notes"
          className="text-center text-sm text-muted-foreground [&_a]:underline-offset-4 [&_a:hover]:underline"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
