/**
 * Central branding configuration for the application and the exported
 * email signature. Update values here rather than in components.
 */

export const COMPANY = {
  name: "Ascendence Health Services",
  wordmarkPrimary: "ASCENDENCE",
  wordmarkSecondary: "HEALTH SERVICES",
  websiteUrl: "https://ascendencehealth.com",
  websiteLabel: "ascendencehealth.com",
} as const;

export const COLORS = {
  charcoal: "#1C1C1C",
  gold: "#A66B28",
  goldSecondary: "#C6A05B",
  goldLight: "#EAC778",
  textSecondary: "#595959",
  pageBackground: "#F7F7F5",
  cardBackground: "#FFFFFF",
  border: "#E5E5E5",
} as const;

/**
 * The email logo asset. The file name is versioned: when the symbol changes,
 * generate a NEW file (e.g. "-v2.png") and update `path` here. Never delete or
 * overwrite a published version, because existing employee signatures
 * reference it directly.
 *
 * `width`/`height` are the display dimensions in the signature. The PNG itself
 * is rendered at 3x for high-density screens.
 */
export const SIGNATURE_LOGO = {
  path: "/images/ascendence-email-symbol-v1.png",
  width: 72,
  height: 50,
  alt: "Ascendence Health Services",
} as const;

function normaliseBaseUrl(value: string | undefined): string {
  if (!value) return "";
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Permanent public origin that hosts the signature logo.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SIGNATURE_ASSET_BASE_URL (recommended; set in Vercel)
 *   2. NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL (Vercel system variable,
 *      always the production domain, even on preview deployments)
 *   3. Empty: the app falls back to the current browser origin and shows a
 *      configuration warning (local development only).
 *
 * Note: these must be referenced literally so Next.js can inline them.
 */
export const CONFIGURED_ASSET_BASE_URL = normaliseBaseUrl(
  process.env.NEXT_PUBLIC_SIGNATURE_ASSET_BASE_URL ||
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
);

export function buildLogoUrl(baseUrl: string): string {
  return `${normaliseBaseUrl(baseUrl)}${SIGNATURE_LOGO.path}`;
}

export function isPermanentHttpsUrl(url: string): boolean {
  return /^https:\/\//i.test(url) && !/^https:\/\/(localhost|127\.0\.0\.1)/i.test(url);
}
