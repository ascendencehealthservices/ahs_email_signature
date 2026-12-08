import { findPosition } from "@/config/positions";
import { cleanText, formatCredentials, isValidEmail, parseUsPhone } from "@/lib/format";

export interface EmployeeFormValues {
  firstName: string;
  lastName: string;
  credentials: string;
  positionId: string;
  customTitle: string;
  email: string;
  phone: string;
}

export type EmployeeField = keyof EmployeeFormValues;

export const EMPTY_FORM: EmployeeFormValues = {
  firstName: "",
  lastName: "",
  credentials: "",
  positionId: "",
  customTitle: "",
  email: "",
  phone: "",
};

/** Validated, normalised data used to build a signature. */
export interface SignatureData {
  firstName: string;
  lastName: string;
  credentials: string;
  title: string;
  email: string;
  phone: { display: string; e164: string } | null;
}

/** Fictional sample shown before the employee enters anything. */
export const SAMPLE_SIGNATURE: SignatureData = {
  firstName: "Jordan",
  lastName: "Morgan",
  credentials: "LPCC",
  title: "Counselor",
  email: "jordan@example.com",
  phone: { display: "(216) 555-0100", e164: "+12165550100" },
};

export type FieldErrors = Partial<Record<EmployeeField, string>>;

export const MAX_LENGTHS: Record<EmployeeField, number> = {
  firstName: 50,
  lastName: 50,
  credentials: 80,
  positionId: 50,
  customTitle: 80,
  email: 254,
  phone: 25,
};

export function resolveTitle(values: EmployeeFormValues): string {
  const position = findPosition(values.positionId);
  if (!position) return "";
  if (position.customTitle === "none") return position.label;
  const custom = cleanText(values.customTitle);
  if (custom) return custom;
  return position.customTitle === "optional" ? position.label : "";
}

export function validateEmployee(values: EmployeeFormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!cleanText(values.firstName)) errors.firstName = "Enter your first name.";
  if (!cleanText(values.lastName)) errors.lastName = "Enter your last name.";

  const position = findPosition(values.positionId);
  if (!position) {
    errors.positionId = "Select your position.";
  } else if (position.customTitle === "required" && !cleanText(values.customTitle)) {
    errors.customTitle = "Enter your job title.";
  }

  const email = values.email.trim();
  if (!email) errors.email = "Enter your Ascendence email address.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address, such as name@ascendencehealth.com.";

  const phone = values.phone.trim();
  if (phone && !parseUsPhone(phone)) {
    errors.phone = "Enter a 10-digit US phone number, such as (216) 555-0100, or leave this blank.";
  }
  return errors;
}

export function isFormEmpty(values: EmployeeFormValues): boolean {
  return Object.values(values).every((v) => !v.trim());
}

/** Returns normalised signature data, or null if the form is not valid. */
export function toSignatureData(values: EmployeeFormValues): SignatureData | null {
  if (Object.keys(validateEmployee(values)).length > 0) return null;
  return {
    firstName: cleanText(values.firstName),
    lastName: cleanText(values.lastName),
    credentials: formatCredentials(values.credentials),
    title: resolveTitle(values),
    email: values.email.trim(),
    phone: values.phone.trim() ? parseUsPhone(values.phone) : null,
  };
}

/**
 * Data for the live preview. Shows the fictional sample until the employee
 * starts typing, then reflects exactly what has been entered, using neutral
 * placeholders for required fields that are still empty.
 */
export function toPreviewData(values: EmployeeFormValues): { data: SignatureData; isSample: boolean } {
  if (isFormEmpty(values)) return { data: SAMPLE_SIGNATURE, isSample: true };
  const first = cleanText(values.firstName);
  const last = cleanText(values.lastName);
  const email = values.email.trim();
  return {
    isSample: false,
    data: {
      firstName: first || (last ? "" : "First"),
      lastName: last || (first ? "" : "Last"),
      credentials: formatCredentials(values.credentials),
      title: resolveTitle(values) || "Position",
      email: email || "name@ascendencehealth.com",
      phone: parseUsPhone(values.phone),
    },
  };
}
