"use client";

import { forwardRef } from "react";
import { POSITIONS, findPosition } from "@/config/positions";
import { MAX_LENGTHS, type EmployeeField, type EmployeeFormValues, type FieldErrors } from "@/lib/employee";

interface EmployeeFormProps {
  values: EmployeeFormValues;
  /** Errors to display (only for fields the user has interacted with). */
  errors: FieldErrors;
  onChange: (field: EmployeeField, value: string) => void;
  onBlur: (field: EmployeeField) => void;
}

const inputBase =
  "block w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-charcoal placeholder:text-[#8a8a8a] " +
  "transition-colors focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-gold/40 sm:text-[15px]";

function inputClass(hasError: boolean) {
  return `${inputBase} ${hasError ? "border-error focus:border-error" : "border-line hover:border-[#cfcfcf] focus:border-gold"}`;
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: (describedBy: string | undefined) => React.ReactNode;
}

function Field({ id, label, required, hint, error, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-charcoal">
        {label}
        {required ? (
          <span className="text-xs font-normal text-muted">Required</span>
        ) : (
          <span className="text-xs font-normal text-muted">Optional</span>
        )}
      </label>
      {children(describedBy)}
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-sm text-error">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 flex-none fill-current">
            <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-.75 4.5a.75.75 0 0 1 1.5 0v4a.75.75 0 0 1-1.5 0v-4ZM10 14.75a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export const EmployeeForm = forwardRef<HTMLInputElement, EmployeeFormProps>(function EmployeeForm(
  { values, errors, onChange, onBlur },
  firstFieldRef,
) {
  const position = findPosition(values.positionId);
  const showCustomTitle = position !== undefined && position.customTitle !== "none";

  const textInput = (
    field: EmployeeField,
    props: React.InputHTMLAttributes<HTMLInputElement> & {
      describedBy: string | undefined;
      required?: boolean;
      ref?: React.Ref<HTMLInputElement>;
    },
  ) => {
    const { describedBy, required, ...rest } = props;
    return (
      <input
        id={`field-${field}`}
        name={field}
        value={values[field]}
        maxLength={MAX_LENGTHS[field]}
        onChange={(e) => onChange(field, e.target.value)}
        onBlur={() => onBlur(field)}
        aria-required={required || undefined}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass(Boolean(errors[field]))}
        {...rest}
      />
    );
  };

  return (
    <form noValidate onSubmit={(e) => e.preventDefault()} aria-label="Employee information" className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="field-firstName" label="First Name" required error={errors.firstName}>
          {(describedBy) =>
            textInput("firstName", {
              ref: firstFieldRef,
              type: "text",
              autoComplete: "given-name",
              placeholder: "e.g. Jordan",
              required: true,
              describedBy,
            })
          }
        </Field>
        <Field id="field-lastName" label="Last Name" required error={errors.lastName}>
          {(describedBy) =>
            textInput("lastName", {
              type: "text",
              autoComplete: "family-name",
              placeholder: "e.g. Morgan",
              required: true,
              describedBy,
            })
          }
        </Field>
      </div>

      <Field
        id="field-credentials"
        label="Professional Credentials"
        hint="Separate multiple credentials with commas, e.g. APRN, PMHNP-BC. Leave blank if not applicable."
        error={errors.credentials}
      >
        {(describedBy) =>
          textInput("credentials", {
            type: "text",
            autoComplete: "off",
            autoCapitalize: "characters",
            spellCheck: false,
            placeholder: "e.g. LPCC or APRN, PMHNP-BC",
            describedBy,
          })
        }
      </Field>

      <Field id="field-positionId" label="Position" required error={errors.positionId}>
        {(describedBy) => (
          <div className="relative">
            <select
              id="field-positionId"
              name="positionId"
              value={values.positionId}
              onChange={(e) => onChange("positionId", e.target.value)}
              onBlur={() => onBlur("positionId")}
              aria-required="true"
              aria-invalid={errors.positionId ? true : undefined}
              aria-describedby={describedBy}
              className={`${inputClass(Boolean(errors.positionId))} appearance-none pr-10 ${values.positionId ? "" : "text-[#8a8a8a]"}`}
            >
              <option value="" disabled>
                Select your position
              </option>
              {POSITIONS.map((p) => (
                <option key={p.id} value={p.id} className="text-charcoal">
                  {p.label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 fill-muted"
            >
              <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
            </svg>
          </div>
        )}
      </Field>

      {showCustomTitle && position && (
        <Field
          id="field-customTitle"
          label="Job Title"
          required={position.customTitle === "required"}
          hint={
            position.customTitle === "optional"
              ? `Enter your specific job title, or leave blank to display “${position.label}”.`
              : "Enter your job title as it should appear in your signature."
          }
          error={errors.customTitle}
        >
          {(describedBy) =>
            textInput("customTitle", {
              type: "text",
              autoComplete: "organization-title",
              placeholder: position.titlePlaceholder ?? "Your job title",
              required: position.customTitle === "required",
              describedBy,
            })
          }
        </Field>
      )}

      <Field id="field-email" label="Ascendence Email Address" required error={errors.email}>
        {(describedBy) =>
          textInput("email", {
            type: "email",
            inputMode: "email",
            autoComplete: "email",
            autoCapitalize: "none",
            spellCheck: false,
            placeholder: "name@ascendencehealth.com",
            required: true,
            describedBy,
          })
        }
      </Field>

      <Field
        id="field-phone"
        label="Direct Phone Number"
        hint="US numbers are formatted automatically, e.g. (216) 555-0100."
        error={errors.phone}
      >
        {(describedBy) =>
          textInput("phone", {
            type: "tel",
            inputMode: "tel",
            autoComplete: "tel-national",
            placeholder: "(216) 555-0100",
            describedBy,
          })
        }
      </Field>
    </form>
  );
});
