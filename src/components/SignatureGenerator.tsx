"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { EmployeeForm } from "@/components/EmployeeForm";
import { PreviewModeToggle, type PreviewMode } from "@/components/PreviewModeToggle";
import { SignaturePreview } from "@/components/SignaturePreview";
import { CONFIGURED_ASSET_BASE_URL, SIGNATURE_LOGO, buildLogoUrl, isPermanentHttpsUrl } from "@/config/brand";
import { copyRichText, downloadTextFile, selectElementContents } from "@/lib/clipboard";
import {
  EMPTY_FORM,
  toPreviewData,
  toSignatureData,
  validateEmployee,
  type EmployeeField,
  type EmployeeFormValues,
} from "@/lib/employee";
import { cleanText, formatCredentials, parseUsPhone } from "@/lib/format";
import {
  generateSignatureHtml,
  generateSignaturePlainText,
  generateStandaloneHtml,
  signatureFileName,
} from "@/lib/signature";

type CopyStatus = "idle" | "copying" | "success" | "error";

const FIELD_LABELS: Record<EmployeeField, string> = {
  firstName: "First Name",
  lastName: "Last Name",
  credentials: "Professional Credentials",
  positionId: "Position",
  customTitle: "Job Title",
  email: "Ascendence Email Address",
  phone: "Direct Phone Number",
};

const noopSubscribe = () => () => {};

/** Origin used for the logo URL: the configured production URL, or (local dev only) the current origin. */
function useAssetBaseUrl(): string {
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
  return CONFIGURED_ASSET_BASE_URL || origin;
}

export function SignatureGenerator() {
  const [values, setValues] = useState<EmployeeFormValues>(EMPTY_FORM);
  const [touched, setTouched] = useState<Partial<Record<EmployeeField, boolean>>>({});
  const [previewMode, setPreviewMode] = useState<PreviewMode>("light");
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const baseUrl = useAssetBaseUrl();
  // Before hydration (local dev only) the relative path keeps the preview image working.
  const logoUrl = baseUrl ? buildLogoUrl(baseUrl) : SIGNATURE_LOGO.path;
  const logoUrlIsPermanent = isPermanentHttpsUrl(logoUrl);

  const errors = useMemo(() => validateEmployee(values), [values]);
  const signatureData = useMemo(() => toSignatureData(values), [values]);
  const preview = useMemo(() => toPreviewData(values), [values]);
  const previewHtml = useMemo(() => generateSignatureHtml(preview.data, { logoUrl }), [preview.data, logoUrl]);

  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([field]) => touched[field as EmployeeField]),
  );
  const isValid = signatureData !== null;
  const missing = (Object.keys(errors) as EmployeeField[]).map((f) => FIELD_LABELS[f]);

  function handleChange(field: EmployeeField, value: string) {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "positionId" && value !== prev.positionId) next.customTitle = "";
      return next;
    });
    if (field === "positionId") setTouched((t) => ({ ...t, positionId: true, customTitle: false }));
    setCopyStatus("idle");
  }

  function handleBlur(field: EmployeeField) {
    setTouched((t) => ({ ...t, [field]: true }));
    setValues((prev) => {
      const raw = prev[field];
      let formatted = raw;
      if (field === "phone") formatted = parseUsPhone(raw)?.display ?? raw.trim();
      else if (field === "credentials") formatted = formatCredentials(raw);
      else if (field === "email") formatted = raw.trim();
      else if (field !== "positionId") formatted = cleanText(raw);
      return formatted === raw ? prev : { ...prev, [field]: formatted };
    });
  }

  async function handleCopy() {
    if (!signatureData) return;
    setCopyStatus("copying");
    try {
      await copyRichText(
        generateSignatureHtml(signatureData, { logoUrl }),
        generateSignaturePlainText(signatureData),
      );
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  }

  function handleDownload() {
    if (!signatureData) return;
    downloadTextFile(
      signatureFileName(signatureData),
      generateStandaloneHtml(signatureData, { logoUrl }),
      "text/html;charset=utf-8",
    );
  }

  function handleManualSelect() {
    setPreviewMode("light");
    requestAnimationFrame(() => {
      if (previewRef.current) selectElementContents(previewRef.current);
    });
  }

  function handleReset() {
    setValues(EMPTY_FORM);
    setTouched({});
    setCopyStatus("idle");
    firstFieldRef.current?.focus();
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      {/* Employee information */}
      <section aria-labelledby="form-heading" className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-7">
        <h2 id="form-heading" className="text-lg font-semibold text-charcoal">
          Your Information
        </h2>
        <p className="mt-1 flex items-start gap-2 text-sm leading-relaxed text-muted">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 flex-none fill-gold">
            <path d="M10 1.5 3.5 4v5c0 4.1 2.8 7.9 6.5 9 3.7-1.1 6.5-4.9 6.5-9V4L10 1.5Zm-1 12.2-3.2-3.2 1.1-1.1L9 11.5l4.1-4.1 1.1 1.1L9 13.7Z" />
          </svg>
          <span>Your information is used only to generate your email signature and is not stored by this application.</span>
        </p>
        <div className="mt-6">
          <EmployeeForm
            ref={firstFieldRef}
            values={values}
            errors={visibleErrors}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </div>
      </section>

      {/* Preview and actions */}
      <section
        aria-labelledby="preview-heading"
        className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-7 lg:sticky lg:top-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="preview-heading" className="text-lg font-semibold text-charcoal">
            Your Email Signature
          </h2>
          <PreviewModeToggle value={previewMode} onChange={setPreviewMode} />
        </div>

        <div className="mt-4 min-h-6">
          {preview.isSample ? (
            <span className="inline-flex items-center rounded-full bg-gold-light/30 px-2.5 py-0.5 text-xs font-medium text-[#6e4719]">
              Sample preview: fictional information
            </span>
          ) : !isValid ? (
            <span className="inline-flex items-center rounded-full bg-page px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-line">
              Preview: complete the required fields
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#e8f2ea] px-2.5 py-0.5 text-xs font-medium text-success">
              Ready to copy
            </span>
          )}
        </div>

        <div className="mt-3">
          <SignaturePreview ref={previewRef} html={previewHtml} mode={previewMode} />
        </div>

        {previewMode === "dark" && (
          <p className="mt-3 rounded-md bg-page px-3 py-2 text-xs leading-relaxed text-muted">
            <strong className="font-semibold text-charcoal">Dark mode simulation.</strong> This approximates how some
            email applications display messages in dark mode. Actual appearance varies by email client. Your copied
            signature is the same in either view.
          </p>
        )}

        <p className="mt-3 text-sm leading-relaxed text-muted">
          This is how your signature is intended to appear in outgoing emails. Appearance may vary slightly depending
          on the recipient&apos;s email application.
        </p>

        {!logoUrlIsPermanent && (
          <p role="note" className="mt-3 rounded-md border border-[#f0d9a8] bg-[#fdf7ea] px-3 py-2 text-xs text-[#6e4719]">
            <strong className="font-semibold">Configuration notice:</strong> the logo address{" "}
            <code className="break-all">{logoUrl || "(not yet available)"}</code> is not a permanent HTTPS URL. Set{" "}
            <code>NEXT_PUBLIC_SIGNATURE_ASSET_BASE_URL</code> before sharing this tool with employees.
          </p>
        )}

        <div className="mt-6 border-t border-line pt-6">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!isValid || copyStatus === "copying"}
            aria-describedby={!isValid ? "copy-requirements" : undefined}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:bg-[#d9c7b0] disabled:text-white disabled:shadow-none"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-5 w-5 fill-current">
              <path d="M7 3a2 2 0 0 0-2 2v1H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H7Zm6 12v1H4V8h1v5a2 2 0 0 0 2 2h6Zm1-2H7V5h7v8Z" />
            </svg>
            {copyStatus === "copying" ? "Copying…" : "Copy Email Signature"}
          </button>

          {!isValid && (
            <p id="copy-requirements" className="mt-2 text-center text-sm text-muted">
              Complete the required fields to enable copying
              {missing.length > 0 && <span className="sr-only">: {missing.join(", ")}</span>}.
            </p>
          )}

          <div aria-live="polite" role="status">
            {copyStatus === "success" && (
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-[#bfdcc5] bg-[#eef7f0] px-4 py-3">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none fill-success">
                  <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm3.7 6.2-4.5 4.5a.75.75 0 0 1-1.06 0L6.3 10.86a.75.75 0 1 1 1.06-1.06l1.31 1.3 3.97-3.96a.75.75 0 0 1 1.06 1.06Z" />
                </svg>
                <div>
                  <p className="font-semibold text-success">Signature copied successfully!</p>
                  <p className="text-sm text-[#2f4f35]">Your email signature is ready to paste into Outlook.</p>
                </div>
              </div>
            )}
          </div>
          <div aria-live="assertive" role="alert">
            {copyStatus === "error" && (
              <div className="mt-4 rounded-lg border border-[#f1c4bf] bg-[#fdf0ee] px-4 py-3 text-sm text-[#7a271a]">
                <p className="font-semibold">Your browser didn&apos;t allow automatic copying.</p>
                <p className="mt-1">You can copy the signature manually instead:</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-5">
                  <li>Select the signature using the button below (or drag across it in the preview).</li>
                  <li>
                    Press <kbd className="font-sans font-semibold">Ctrl</kbd>+<kbd className="font-sans font-semibold">C</kbd>{" "}
                    (Windows) or <kbd className="font-sans font-semibold">⌘</kbd>+<kbd className="font-sans font-semibold">C</kbd>{" "}
                    (Mac).
                  </li>
                  <li>Paste it into the Outlook signature editor.</li>
                </ol>
                <button
                  type="button"
                  onClick={handleManualSelect}
                  className="mt-3 rounded-md border border-[#e3a59d] bg-white px-3 py-1.5 font-medium text-[#7a271a] hover:bg-[#fff7f6]"
                >
                  Select signature
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-sm">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!isValid}
              className="rounded-md px-3 py-1.5 font-medium text-charcoal underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-[#a3a3a3] disabled:no-underline"
            >
              Download HTML
            </button>
            <span aria-hidden="true" className="text-line">
              |
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md px-3 py-1.5 font-medium text-charcoal underline-offset-4 hover:underline"
            >
              Reset Form
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
