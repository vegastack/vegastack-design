// @vegastack download-01@0.183.0 sha256-yEEwv2eOlICA4dltSN0nxmKdaUV1hXxWToYMw++E7Tw=

import { Globe, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppPicture } from "./components/app-picture";
import { DownloadPage } from "./components/download-page";

/**
 * `download-01` — the public download page (decision 44): the aurora hero names the visitor's
 * platform with the page's one large button and a slice of the app; every platform follows on two
 * cards, with a QR code and, when signed in, a link by email for the other device. It replaces
 * `get-app-01`. Read the platform from the request, so the right button paints first.
 *
 * Server-safe: only `EmailLink` and the hero's drift run in the browser.
 *
 * @example
 * // app/download-01/page.tsx, straight after `shadcn add @vegastack/download-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <main className="px-4 py-10">
      <DownloadPage
        description="VegaStack for Mac puts your Assistant one shortcut away: ask from any app, record calls without a bot joining, and answer what needs you."
        download={
          <Button
            size="lg"
            shape="pill"
            nativeButton={false}
            render={<a href="/download/mac" />}
          >
            Download for Mac
          </Button>
        }
        meta="macOS 14.2 or later"
        hero={<AppPicture os="mac" />}
        platforms={[
          {
            icon: <Monitor />,
            name: "Mac",
            here: true,
            meta: "macOS 14.2 or later",
            action: (
              <Button
                size="sm"
                shape="pill"
                variant="outline"
                nativeButton={false}
                render={<a href="/download/mac" />}
              >
                Download
              </Button>
            ),
          },
          {
            icon: <Globe />,
            name: "On the web",
            meta: "Nothing to install",
            action: (
              <Button
                size="sm"
                shape="pill"
                variant="outline"
                nativeButton={false}
                render={<a href="/" />}
              >
                Continue on the web
              </Button>
            ),
          },
        ]}
        qr={{
          url: "https://vegastack.com/download/phone",
          shortLink: "vegastack.com/download/phone",
        }}
        signedIn={false}
      />
    </main>
  );
}
