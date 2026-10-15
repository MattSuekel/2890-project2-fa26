import type { ContactSettings } from "./cms/types";

export function getProjectUrl(slug: string): string {
  return `/project/${encodeURIComponent(slug)}`;
}

export function getContactLinks(settings: ContactSettings | null | undefined) {
  const email = settings?.email?.trim();
  const phone = settings?.phone?.trim();

  return {
    direct: [
      ...(email ? [{ label: email, url: `mailto:${email}` }] : []),
      ...(phone ? [{ label: phone, url: `tel:${phone.replace(/[^\d+]/g, "")}` }] : []),
    ],
    socials: (settings?.socials ?? []).filter(
      ({ label, url }) => label && /^https?:\/\//i.test(url),
    ),
  };
}
