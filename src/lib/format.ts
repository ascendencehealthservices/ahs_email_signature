/** Trims and collapses internal runs of whitespace to a single space. */
export function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * Normalises a comma-separated credential list:
 * "  APRN ,PMHNP-BC,, " -> "APRN, PMHNP-BC"
 */
export function formatCredentials(value: string): string {
  return value
    .split(",")
    .map(cleanText)
    .filter(Boolean)
    .join(", ");
}

/** "Jordan", "Morgan", "LPCC" -> "Jordan Morgan, LPCC". Omits empty parts. */
export function formatDisplayName(firstName: string, lastName: string, credentials: string): string {
  const name = [cleanText(firstName), cleanText(lastName)].filter(Boolean).join(" ");
  const creds = formatCredentials(credentials);
  if (!name) return creds;
  return creds ? `${name}, ${creds}` : name;
}

export interface FormattedPhone {
  display: string;
  /** E.164 value for tel: links, e.g. +12165550100 */
  e164: string;
}

/**
 * Parses a standard US telephone number (10 digits, optionally prefixed by 1).
 * Returns null if the value is not a valid US number.
 */
export function parseUsPhone(value: string): FormattedPhone | null {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  // NANP: area code and exchange cannot start with 0 or 1.
  if (/^[01]/.test(digits) || /^[01]/.test(digits.slice(3))) return null;
  return {
    display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
    e164: `+1${digits}`,
  };
}

const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

export function isValidEmail(value: string): boolean {
  const email = value.trim();
  return email.length <= 254 && EMAIL_PATTERN.test(email) && !email.includes("..");
}
