export interface SiteConfig {
  brand?: string;
  brandLocal?: string;
  facebookPage?: string;
  whatsapp?: string;
  deliveryTime?: string;
  heroDesign?: string;
  currency?: string;
}

declare global {
  interface Window {
    SITE?: SiteConfig;
  }
}

// public/site.config.js is a classic script in index.html, so it has run before this module.
export const S: SiteConfig = window.SITE ?? {};

export const configured = !!S.facebookPage && S.facebookPage !== "YOUR_PAGE_USERNAME";

export function messengerUrl(text?: string): string {
  if (!configured) return "#";
  return `https://m.me/${encodeURIComponent(S.facebookPage as string)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function whatsappUrl(text?: string): string {
  if (!S.whatsapp) return "";
  return `https://wa.me/${S.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const money = (n: number) => `${S.currency || ""}${n.toLocaleString("en-IN")}`;

export const MSG = {
  ask: "Assalamu alaikum! We'd like to ask about an invitation.",
  order: "Assalamu alaikum! We'd like to order an invitation.",
};
