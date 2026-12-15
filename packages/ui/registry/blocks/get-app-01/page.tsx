// @vegastack get-app-01@0.173.2 sha256-rWiv+12RHPpcipQPixwbspTtnGn/xMx9zUMjVVK01Tc=

import { GetApp } from "./components/get-app";

/**
 * `get-app-01` — the download page: web, Mac and phone as three equal cards, each a real slice of
 * VegaStack on a toned stage (the URL bar and Home's prompt; the Quick ask panel with ⌥ Space and a
 * call being recorded; a phone-shaped card with the QR code), one line through all three, and
 * icon buttons — the one for the device the page is open on is primary. Pass the store marks
 * through `icons`.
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
        webAddress="app.vegastack.com"
        qrValue="https://vegastack.com/get"
        links={{
          web: "/",
          mac: "/download/mac",
          ios: "/download/ios",
          android: "/download/android",
        }}
      />
    </main>
  );
}
