// Current product artwork shown on Google Workspace, Google Play and Microsoft 365.
// Corporate favicons can be identical across a provider's services.
const icons = new Map([
  [
    "teams.microsoft.com",
    "https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/Teams-Icon-FY26",
  ],
  [
    "mail.google.com",
    "https://www.gstatic.com/images/branding/productlogos/gmail_2026/v2/web/192px.svg",
  ],
  [
    "drive.google.com",
    "https://www.gstatic.com/images/branding/productlogos/drive_2026/v2/web/192px.svg",
  ],
  [
    "calendar.google.com",
    "https://www.gstatic.com/images/branding/productlogos/calendar_2026/v2/web/192px.svg",
  ],
  [
    "contacts.google.com",
    "https://play-lh.googleusercontent.com/Ojx9mA-MvK6RMsiLR9RqNuXldBBlFLGCBakylruyouG9L4GDadjgO4-T9CpbHpo4N7Y7YshMkcgdtPH48YFgSw=s96",
  ],
  [
    "outlook.office.com",
    "https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/product-icon-M365-Outlook-48x48-1",
  ],
  [
    "onedrive.live.com",
    "https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/OneDrive-Icon-FY26",
  ],
  [
    "docs.google.com",
    "https://www.gstatic.com/images/branding/productlogos/docs_2026/v2/web/192px.svg",
  ],
  [
    "sheets.google.com",
    "https://www.gstatic.com/images/branding/productlogos/sheets_2026q3/v1/web/192px.svg",
  ],
  [
    "slides.google.com",
    "https://www.gstatic.com/images/branding/productlogos/slides_2026/v2/web/192px.svg",
  ],
  [
    "meet.google.com",
    "https://www.gstatic.com/images/branding/productlogos/meet_2026/v2/web/192px.svg",
  ],
]);

export const productIconUrl = (site: string, page: string) =>
  icons.get(site) ??
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;
