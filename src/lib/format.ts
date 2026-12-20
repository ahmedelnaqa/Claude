import type { ResumeData, Role } from "./resume-schema";

// Shared text helpers for the DOCX and PDF renderers so both files say the same thing.

export const COLOURS = {
  heading: "1F3864", // dark blue
  link: "1F4E9A", // single link blue
  text: "000000",
  muted: "404040",
};

export function dateRange(start: string, end: string): string {
  const s = start.trim();
  const e = end.trim();
  if (s && e) return `${s} – ${e}`; // en dash is allowed in date ranges
  return s || e;
}

const TYPE_LABEL: Partial<Record<Role["employmentType"], string>> = {
  "part-time": "Part-time",
  casual: "Casual",
  contract: "Contract",
  internship: "Internship",
};

/** Job title with casual/part-time/contract marked, as AU resumes expect. */
export function roleTitle(role: Role): string {
  const label = TYPE_LABEL[role.employmentType];
  return label ? `${role.title} (${label})` : role.title;
}

export function joinNonEmpty(parts: string[], sep = ", "): string {
  return parts.map((p) => p.trim()).filter(Boolean).join(sep);
}

export type ContactItem = { text: string; href?: string };

function hasScheme(url: string) {
  return /^[a-z][a-z0-9+.-]*:/i.test(url);
}

/** Only http(s) links from the source are made clickable. Nothing is guessed. */
export function safeHref(url: string): string | undefined {
  const u = url.trim();
  if (!u) return undefined;
  const withScheme = hasScheme(u) ? u : `https://${u}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

export function contactItems(data: ResumeData): ContactItem[] {
  const h = data.header;
  const items: ContactItem[] = [];
  if (h.location.trim()) items.push({ text: h.location.trim() });
  if (h.phone.trim()) {
    items.push({ text: h.phone.trim(), href: `tel:${h.phone.replace(/[^\d+]/g, "")}` });
  }
  if (h.email.trim()) items.push({ text: h.email.trim(), href: `mailto:${h.email.trim()}` });
  for (const link of h.links) {
    const href = safeHref(link.url);
    const text = link.label.trim() || (href ? displayUrl(href) : "");
    if (text) items.push({ text, href });
  }
  return items;
}

export function hasRoles(roles: Role[]) {
  return roles.some((r) => r.title.trim() || r.organisation.trim());
}

export function cleanList(items: string[]) {
  return items.map((i) => i.trim()).filter(Boolean);
}

export function safeFileName(name: string): string {
  const base = name.trim().replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "");
  return `${base || "Resume"}_Resume`;
}
