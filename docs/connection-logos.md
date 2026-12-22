# Connection logos

Use this checklist when adding an app, renaming a service or updating artwork. The same connection should look familiar in settings, in a draft and on a phone.

**One source for web and mobile.** Keep approved transparent PNGs and their source records in the [design system](../packages/ui/registry/brand-marks). The registry supplies web. The design tokens package supplies Flutter. Update the logo here once. Never maintain a separate product icon catalog in an app.

## 1. Choose the mark people expect

| Where                                    | Show                                                                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connect, reconnect, consent, admin setup | The account provider’s official mark beside its full name, such as Google Workspace or Microsoft 365. Use the provider’s own approved artwork and layout for a sign-in button.                          |
| A specific service or action             | The product doing the work. Show Gmail for Gmail, Calendar for Google Calendar, Drive for Google Drive and OneDrive for OneDrive. Outlook Mail, Calendar and Contacts use Outlook with distinct labels. |
| A file, meeting or message               | Mark the source when known. A PDF still gets its file-type icon. A generic people search does not prove Google or Microsoft was used.                                                                   |
| A mixed workspace                        | Use the actual account or tool on each row. Show the account address when needed to distinguish choices.                                                                                                |

Keep one mark per identity. Avoid repeating it in explanatory text. **No stand-ins for Google, Microsoft or any service you add or refresh.** Never substitute initials, a plug, a generic cloud, the parent company, a blank tile or a broken image. Keep the name and reserved space while loading or unavailable. Preserve the existing custom-site behavior for unknown connections.

## 2. Get current artwork

- Check the provider’s current product page, brand kit and latest redesign announcement. Compare the actual pixels. A valid URL and a recent download can still give you an old logo. Two unrelated products returning the same company mark is a warning.
- Record the official source URL, date checked and applicable brand terms in the change. Confirm the intended use is permitted. Never redraw, recolor, stretch or crop the artwork. Keep any required clear space or sign-in background.
- Deliver **transparent PNGs** to web and mobile. A vector may be the official source. Export it at the intended aspect ratio on a transparent canvas. Check for real transparent pixels, visible artwork, clean edges and no baked-in white rectangle. An alpha channel alone proves little.

## 3. Wire it once

1. Save the approved product PNG in `packages/ui/registry/brand-marks/`. Use a 96 × 96 transparent canvas. Record the official source and site in `products.json`. For a bundled account symbol, follow the [source and PNG checks](RUNBOOK.md).
2. Register the brand in [BrandLogo](../packages/ui/registry/ui/brand-logo.tsx). Map account, storage, tool and automation keys in [ConnectionIcon](../packages/ui/registry/ui/connection-icon.tsx). Products can share a host, so identify them by key. Include the service in the [no-placeholder policy](../packages/ui/registry/ui/logo.tsx). Update previews, docs and tests. Replace any old expectation of a fallback letter for that brand.
3. Run `pnpm gen`. Bump `@vegastack/ui` for registry changes, `@vegastack/design-tokens` for mobile assets and `@vegastack/design` for shipped code or skills. An empty changeset publishes nothing.
4. [Pull the release](RUNBOOK.md) in both clients. Use the shared logo components. Never edit generated copies. Keep the name accessible and hide decorative duplicates from screen readers.
5. Check setup, settings, CRM, permissions, automations, chat steps and details, drafts, file menus, comments, recording follow-ups, Home and notifications wherever the app appears.

## 4. Prove it before closing

- Run `pnpm check:component connection-icon` and Flutter’s `test/widgets/connection_icon_test.dart`. Test every alias. Decode the real PNGs, check for transparent and visible pixels, and confirm the logos work with the network off.
- Inspect desktop (1440 px), narrow web (390 px) and native mobile in light and dark. Check actual small sizes, long names, keyboard focus and accessibility labels. Switch accounts quickly. The old icon must never flash beside the new account.
- Test a cold load, repeat load, failed image and blocked upstream network. Check for stale icons after an update. Compare the deployed marks with the approved pixels. A green build or a mocked screenshot alone is insufficient.
- In the PR, record the sources, aliases, screenshots and test results. Track design publication, consumer merges, web deployment and mobile distribution separately.

## Reference example

Checked 22 December 2026. [Google’s refresh](https://workspaceupdates.googleblog.com/2026/05/introducing-fresh-visual-identity-for-Google-Workspace-app-icons.html) and [Microsoft’s refresh](https://techcommunity.microsoft.com/blog/microsoft365insiderblog/new-microsoft-365-icons-for-the-ai-era/4458674) superseded older images still available from their CDNs. Check [Google Workspace](https://workspace.google.com/) and [Microsoft 365](https://www.microsoft.com/en-us/microsoft-365) again before the next update. Sign-in controls have separate [Google](https://developers.google.com/identity/branding-guidelines) and [Microsoft](https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-branding-in-apps) guidance.
