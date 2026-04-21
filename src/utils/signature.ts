import type { SignatureData, SignatureFieldKey } from "../types/signature";

export function updateSignatureData(
  data: SignatureData,
  field: SignatureFieldKey,
  value: string,
): SignatureData {
  return {
    ...data,
    [field]: value,
  };
}

export function getNameInitials(fullName: string): string {
  const parts = fullName
    .split(" ")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) {
    return "FS";
  }

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function ensureUrlProtocol(url: string): string {
  if (!url.trim()) {
    return "#";
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

export function formatWebsiteLabel(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function normalizePhoneHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");

  return cleaned || phone;
}

export function buildRoleLine(jobTitle: string, department: string): string {
  return [jobTitle, department].filter(Boolean).join(" - ");
}

export function getColorValue(value: string, fallback: string): string {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}
