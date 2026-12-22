# Connection logos

Use this checklist when adding an app, renaming a service or updating artwork. The same connection should look familiar in settings, in a draft and on a phone.

**Where the artwork lives.** The design system owns this guide, service keys, shared components and bundled account marks. Its registry and phone package supply the Google and Microsoft account PNGs. The [web icon cache](https://github.com/vegastack/vegastack-ai-platform-web-app/tree/develop/src/shared/site-icon) serves one reviewed PNG per product to both web and Flutter. For example, update the OneDrive PNG there once. Use its design-system key in every screen.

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

1. Start in the design system. Register the brand and site in [BrandLogo](../packages/ui/registry/ui/brand-logo.tsx) and map every account, storage, agent and tool alias in [ConnectionIcon](../packages/ui/registry/ui/connection-icon.tsx). Include the service in the [no-placeholder policy](../packages/ui/registry/ui/logo.tsx). Update its preview, docs and tests. If an older test expects a letter for that brand, replace that expectation and keep coverage for unrelated brands. Use the [release and pull runbook](RUNBOOK.md) for bundled account marks and generated files.
2. Check whether the hostname uniquely identifies this product. If two apps share one host, give them separate product keys in the registry, web route and phone client before adding artwork. Never overwrite another product’s icon.
3. For product icons, update the web app’s server-only `src/shared/site-icon/product-icons.json` with the exact hostname, official source and base64 of the reviewed 96 × 96 PNG. Keep the authenticated favicon route. The first request after a restart must work without vendor access. Leave custom sites on the existing safe fetch path. Change the product cache version in both clients when replacing immutable images.
4. Run `pnpm gen` and add a changeset bumping `@vegastack/ui` for a registry change. Bump `@vegastack/design` for shipped skills or code and `@vegastack/design-tokens` for phone assets when affected. An empty documentation changeset publishes nothing.
5. Pull the published registry into web and design tokens into Flutter. Use the shared components, including `AppLogo` and `ConnectionIcon` on mobile. Never patch generated copies. Keep the service name accessible. Hide decorative duplicates from screen readers.
6. Check setup, account settings, CRM, permissions, automations, chat steps and details, drafts, file menus, comments, recording follow-ups, Home and notifications wherever the app appears.

## 4. Prove it before closing

- Run the registry component tests, the web app’s `src/shared/site-icon/server.test.ts` and Flutter’s `test/widgets/connection_icon_test.dart`. Cover all aliases and the real response bytes. Require a valid PNG with visible and transparent pixels. Verify that known products make no outbound request.
- Inspect desktop (1440 px), narrow web (390 px) and native mobile in light and dark. Check actual small sizes, long names, keyboard focus and accessibility labels. Switch accounts quickly. The old icon must never flash beside the new account.
- Test a cold load, repeat load, failed image and blocked upstream network. Check for stale icons after an update. Verify the deployed response and compare it with the approved pixels. A green build or a mocked screenshot alone is insufficient.
- In the PR, record the sources, aliases, screenshots and test results. Track design publication, consumer merges, web deployment and mobile distribution separately.

## Reference example

Checked 22 December 2026. [Google’s refresh](https://workspaceupdates.googleblog.com/2026/05/introducing-fresh-visual-identity-for-Google-Workspace-app-icons.html) and [Microsoft’s refresh](https://techcommunity.microsoft.com/blog/microsoft365insiderblog/new-microsoft-365-icons-for-the-ai-era/4458674) superseded older images still available from their CDNs. Check [Google Workspace](https://workspace.google.com/) and [Microsoft 365](https://www.microsoft.com/en-us/microsoft-365) again before the next update. Sign-in controls have separate [Google](https://developers.google.com/identity/branding-guidelines) and [Microsoft](https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-branding-in-apps) guidance.
