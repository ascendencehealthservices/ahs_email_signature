/**
 * Position options shown in the "Position" dropdown.
 *
 * To add a role, append an entry. `id` must be unique and stable.
 *
 * customTitle:
 *   "none"     – the label is used as the job title in the signature.
 *   "optional" – a "Job Title" field is shown; if left blank, the label is used.
 *   "required" – a "Job Title" field is shown and must be completed.
 */
export type CustomTitleMode = "none" | "optional" | "required";

export interface PositionOption {
  id: string;
  label: string;
  customTitle: CustomTitleMode;
  /** Placeholder text for the Job Title field, when shown. */
  titlePlaceholder?: string;
}

export const POSITIONS: readonly PositionOption[] = [
  { id: "counselor", label: "Counselor", customTitle: "none" },
  { id: "nurse-practitioner", label: "Nurse Practitioner", customTitle: "none" },
  {
    id: "administrative-staff",
    label: "Administrative Staff",
    customTitle: "optional",
    titlePlaceholder: "e.g. Office Manager",
  },
  {
    id: "leadership",
    label: "Leadership",
    customTitle: "required",
    titlePlaceholder: "e.g. Clinical Director",
  },
  {
    id: "other",
    label: "Other",
    customTitle: "required",
    titlePlaceholder: "e.g. Intake Coordinator",
  },
];

export function findPosition(id: string): PositionOption | undefined {
  return POSITIONS.find((p) => p.id === id);
}
