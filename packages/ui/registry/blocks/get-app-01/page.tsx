// @vegastack get-app-01@0.183.0 sha256-tfOOm11KNZSso9GkDKQKUutbLi12lelFBqCIGLknmIE=

import { GetApp } from "./components/get-app";

/**
 * `get-app-01` — the download page: web, desktop (Mac and Windows) and phone as three equal cards, each a real slice of
 * VegaStack on a toned stage (the URL bar and Home's prompt; the Quick ask panel with ⌥ Space and a
 * call being recorded; a phone-shaped card with the QR code), one line through all three, and
 * icon buttons — the one for the device the page is open on is primary; Android here is not
 * published yet, so it reads "Coming soon". Pass the store marks through `icons`.
 *
 * @deprecated Use `download-01`: a hero led by the visitor's platform, every platform on two
 * cards, the QR code and a link by email. Retired once `/download` uses it.
 *
 * Server-safe: the page is; `GetApp` is the client leaf (it reads the platform).
 *
 * @example
 * // app/get-app-01/page.tsx, straight after `shadcn add @vegastack/get-app-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <GetApp
        webAddress="vegastack.com"
        qrValue="https://vegastack.com/get"
        links={{
          web: "/",
          desktop: { mac: "/download/mac", windows: "/download/windows" },
          ios: "/download/ios",
        }}
      />
    </main>
  );
}
