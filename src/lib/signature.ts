/**
 * Email signature template.
 *
 * This is the single source of truth for the signature markup: the live
 * preview, the clipboard copy and the HTML download all call these functions.
 *
 * Email-client constraints (Outlook desktop uses the Word rendering engine):
 *   - table-based layout, inline styles only, no classes or <style> blocks
 *   - explicit image dimensions and an absolute HTTPS image URL
 *   - Arial / Helvetica only; no web fonts, flexbox, grid or CSS variables
 *   - no background colours, so the client's own (light or dark) background shows
 *
 * IMPORTANT: the preview's dark-mode simulation (globals.css) matches the exact
 * `color:#xxxxxx` strings below. Keep colours written in this form.
 */
import { COLORS, COMPANY, SIGNATURE_LOGO } from "@/config/brand";
import type { SignatureData } from "@/lib/employee";
import { escapeHtml } from "@/lib/escape";
import { formatDisplayName } from "@/lib/format";

const FONT = "Arial,Helvetica,sans-serif";

/** Layout widths in px. Total ≈ 487px. */
export const SIGNATURE_LAYOUT = {
  brandWidth: 130,
  gap: 18,
  infoWidth: 320,
} as const;

interface TextStyle {
  size: number;
  lineHeight: number;
  color: string;
  weight?: "normal" | "bold" | "600";
  letterSpacing?: number;
}

function textCss({ size, lineHeight, color, weight = "normal", letterSpacing }: TextStyle): string {
  return [
    `font-family:${FONT}`,
    `font-size:${size}px`,
    `line-height:${lineHeight}px`,
    "mso-line-height-rule:exactly",
    `font-weight:${weight}`,
    `color:${color}`,
    letterSpacing ? `letter-spacing:${letterSpacing}px` : "",
  ]
    .filter(Boolean)
    .join(";");
}

function linkCss(style: TextStyle): string {
  return `${textCss(style)};text-decoration:none`;
}

function infoRow(content: string, style: TextStyle, paddingBottom = 0): string {
  return (
    `<tr><td style="padding:0 0 ${paddingBottom}px 0;${textCss(style)};word-wrap:break-word;overflow-wrap:break-word;">` +
    content +
    `</td></tr>`
  );
}

export interface SignatureOptions {
  /** Absolute HTTPS URL of the signature logo PNG. */
  logoUrl: string;
}

export function generateSignatureHtml(data: SignatureData, { logoUrl }: SignatureOptions): string {
  const name = escapeHtml(formatDisplayName(data.firstName, data.lastName, data.credentials));
  const title = escapeHtml(data.title);
  const email = escapeHtml(data.email);
  const website = escapeHtml(COMPANY.websiteUrl);

  const nameStyle: TextStyle = { size: 16, lineHeight: 21, color: COLORS.charcoal, weight: "bold" };
  const titleStyle: TextStyle = { size: 13, lineHeight: 18, color: COLORS.textSecondary };
  const contactStyle: TextStyle = { size: 12, lineHeight: 18, color: COLORS.textSecondary };
  const websiteStyle: TextStyle = { size: 12, lineHeight: 18, color: COLORS.gold, weight: "600" };

  const rows: string[] = [];
  if (name) rows.push(infoRow(name, nameStyle, 2));
  if (title) rows.push(infoRow(title, titleStyle, 8));
  if (email) {
    rows.push(
      infoRow(
        `<a href="mailto:${email}" style="${linkCss(contactStyle)}">${email}</a>`,
        contactStyle,
      ),
    );
  }
  if (data.phone) {
    const phoneHref = escapeHtml(`tel:${data.phone.e164}`);
    rows.push(
      infoRow(
        `<a href="${phoneHref}" style="${linkCss(contactStyle)}">${escapeHtml(data.phone.display)}</a>`,
        contactStyle,
      ),
    );
  }
  rows.push(
    infoRow(
      `<a href="${website}" target="_blank" rel="noopener noreferrer" style="${linkCss(websiteStyle)}">${escapeHtml(COMPANY.websiteLabel)}</a>`,
      websiteStyle,
    ),
  );

  const { brandWidth, gap, infoWidth } = SIGNATURE_LAYOUT;
  const wordmarkPrimary: TextStyle = { size: 13, lineHeight: 16, color: COLORS.charcoal, weight: "bold", letterSpacing: 2 };
  const wordmarkSecondary: TextStyle = { size: 9, lineHeight: 12, color: COLORS.gold, letterSpacing: 2 };
  const table = `border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt`;
  const tableAttrs = `role="presentation" cellpadding="0" cellspacing="0" border="0"`;

  // Letter-spacing adds trailing space after the last character; matching
  // left padding keeps the wordmark optically centred under the symbol.
  const brand =
    `<table ${tableAttrs} align="center" style="${table};margin:0 auto;">` +
    `<tr><td align="center" style="padding:0 0 8px 0;text-align:center;">` +
    `<a href="${website}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;border:0;">` +
    `<img src="${escapeHtml(logoUrl)}" width="${SIGNATURE_LOGO.width}" height="${SIGNATURE_LOGO.height}" alt="${escapeHtml(SIGNATURE_LOGO.alt)}" ` +
    `style="display:block;width:${SIGNATURE_LOGO.width}px;height:${SIGNATURE_LOGO.height}px;max-width:${SIGNATURE_LOGO.width}px;border:0;outline:none;text-decoration:none;margin:0 auto;font-family:${FONT};font-size:10px;line-height:12px;color:${COLORS.gold};" />` +
    `</a></td></tr>` +
    `<tr><td align="center" style="padding:0 0 0 ${wordmarkPrimary.letterSpacing}px;text-align:center;white-space:nowrap;${textCss(wordmarkPrimary)};">${escapeHtml(COMPANY.wordmarkPrimary)}</td></tr>` +
    `<tr><td align="center" style="padding:3px 0 0 ${wordmarkSecondary.letterSpacing}px;text-align:center;white-space:nowrap;${textCss(wordmarkSecondary)};">${escapeHtml(COMPANY.wordmarkSecondary)}</td></tr>` +
    `</table>`;

  return (
    `<table ${tableAttrs} style="${table};font-family:${FONT};">` +
    `<tr>` +
    `<td width="${brandWidth}" align="center" valign="middle" style="width:${brandWidth}px;padding:0;vertical-align:middle;text-align:center;">${brand}</td>` +
    `<td width="${gap}" style="width:${gap}px;padding:0;font-size:1px;line-height:1px;">&nbsp;</td>` +
    `<td width="${infoWidth}" valign="middle" style="width:${infoWidth}px;padding:2px 0 2px ${gap}px;vertical-align:middle;border-left:1px solid ${COLORS.goldSecondary};">` +
    `<table ${tableAttrs} style="${table};">${rows.join("")}</table>` +
    `</td>` +
    `</tr>` +
    `</table>`
  );
}

/** Plain-text version for the text/plain clipboard flavour. */
export function generateSignaturePlainText(data: SignatureData): string {
  return [
    formatDisplayName(data.firstName, data.lastName, data.credentials),
    data.title,
    COMPANY.name,
    data.email,
    data.phone?.display ?? "",
    COMPANY.websiteLabel,
  ]
    .filter(Boolean)
    .join("\n");
}

/** A complete, standalone HTML document containing the signature. */
export function generateStandaloneHtml(data: SignatureData, options: SignatureOptions): string {
  const fullName = escapeHtml([data.firstName, data.lastName].filter(Boolean).join(" "));
  return [
    "<!DOCTYPE html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex, nofollow">',
    `<title>Email Signature - ${fullName} - ${escapeHtml(COMPANY.name)}</title>`,
    "</head>",
    '<body style="margin:0;padding:24px;">',
    generateSignatureHtml(data, options),
    "</body>",
    "</html>",
    "",
  ].join("\n");
}

export function signatureFileName(data: SignatureData): string {
  const slug = [data.firstName, data.lastName]
    .join("-")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `ascendence-signature${slug ? `-${slug}` : ""}.html`;
}
