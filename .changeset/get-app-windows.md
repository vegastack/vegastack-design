---
"@vegastack/ui": minor
---

🔧 **get-app-01 serves Windows and unpublished builds.** ⚠ `GetApp`'s `links.mac` becomes `links.desktop: { mac?, windows? }`: the desktop card shows a button for each published installer, the one for this device primary, and "Desktop app · Coming soon" when neither is out. The iOS and Android links are optional; a missing one reads "Coming soon". `children` sits under the cards for the app's own install notes (checksums, an unsigned installer's steps).
