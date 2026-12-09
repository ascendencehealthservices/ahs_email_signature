import { describe, expect, it } from "vitest";
import {
  EMPTY_FORM,
  SAMPLE_SIGNATURE,
  toPreviewData,
  toSignatureData,
  validateEmployee,
  type EmployeeFormValues,
} from "./employee";
import {
  generateSignatureHtml,
  generateSignaturePlainText,
  generateStandaloneHtml,
  signatureFileName,
} from "./signature";

const LOGO = "https://ahs-email-signature.vercel.app/images/ascendence-email-symbol-v1.png";

const valid: EmployeeFormValues = {
  firstName: " Jordan ",
  lastName: "Morgan",
  credentials: "LPCC",
  positionId: "counselor",
  customTitle: "",
  email: " jordan@example.com ",
  phone: "216.555.0100",
};

describe("validateEmployee", () => {
  it("requires first name, last name, position and email", () => {
    expect(Object.keys(validateEmployee(EMPTY_FORM)).sort()).toEqual(
      ["email", "firstName", "lastName", "positionId"].sort(),
    );
  });
  it("accepts a valid form without optional fields", () => {
    expect(validateEmployee({ ...valid, credentials: "", phone: "" })).toEqual({});
  });
  it("requires a custom title for Other and Leadership", () => {
    expect(validateEmployee({ ...valid, positionId: "other" }).customTitle).toBeDefined();
    expect(validateEmployee({ ...valid, positionId: "leadership" }).customTitle).toBeDefined();
    expect(validateEmployee({ ...valid, positionId: "other", customTitle: "Intake Coordinator" })).toEqual({});
  });
  it("rejects invalid phone numbers but allows blank", () => {
    expect(validateEmployee({ ...valid, phone: "555-0100" }).phone).toBeDefined();
    expect(validateEmployee({ ...valid, phone: "   " }).phone).toBeUndefined();
  });
});

describe("toSignatureData", () => {
  it("normalises values", () => {
    expect(toSignatureData(valid)).toEqual({
      firstName: "Jordan",
      lastName: "Morgan",
      credentials: "LPCC",
      title: "Counselor",
      email: "jordan@example.com",
      phone: { display: "(216) 555-0100", e164: "+12165550100" },
    });
  });
  it("uses the position label when an optional title is blank", () => {
    expect(toSignatureData({ ...valid, positionId: "administrative-staff" })?.title).toBe("Administrative Staff");
    expect(
      toSignatureData({ ...valid, positionId: "administrative-staff", customTitle: " Office  Manager " })?.title,
    ).toBe("Office Manager");
  });
  it("never assigns credentials from the position", () => {
    expect(toSignatureData({ ...valid, positionId: "nurse-practitioner", credentials: "" })?.credentials).toBe("");
  });
  it("returns null when invalid", () => {
    expect(toSignatureData({ ...valid, email: "nope" })).toBeNull();
  });
});

describe("toPreviewData", () => {
  it("shows the fictional sample for an empty form", () => {
    expect(toPreviewData(EMPTY_FORM)).toEqual({ data: SAMPLE_SIGNATURE, isSample: true });
  });
  it("reflects entered values once typing starts", () => {
    const { data, isSample } = toPreviewData({ ...EMPTY_FORM, firstName: "Alex" });
    expect(isSample).toBe(false);
    expect(data.firstName).toBe("Alex");
    expect(data.phone).toBeNull();
    expect(data.credentials).toBe("");
  });
});

describe("generateSignatureHtml", () => {
  const data = toSignatureData(valid)!;
  const html = generateSignatureHtml(data, { logoUrl: LOGO });

  it("contains the employee information in order", () => {
    const order = ["Jordan Morgan, LPCC", "Counselor", "jordan@example.com", "(216) 555-0100", ">ascendencehealth.com<"].map(
      (s) => html.indexOf(s),
    );
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("uses clickable links", () => {
    expect(html).toContain('href="mailto:jordan@example.com"');
    expect(html).toContain('href="tel:+12165550100"');
    expect(html).toContain('href="https://ascendencehealth.com"');
  });

  it("renders the company name as live text and the logo as an absolute PNG", () => {
    expect(html).toContain(">ASCENDENCE<");
    expect(html).toContain(">HEALTH SERVICES<");
    expect(html).toContain(`src="${LOGO}"`);
    expect(html).toMatch(/<img [^>]*width="72" height="50" alt="Ascendence Health Services"/);
  });

  it("is table-based with inline styles and avoids unsupported CSS", () => {
    expect(html.startsWith("<table")).toBe(true);
    expect(html).not.toMatch(/class=|<style|<script|display:\s*(flex|grid)|var\(|\.svg|data:image|background/i);
  });

  it("omits optional fields and stray punctuation", () => {
    const minimal = generateSignatureHtml({ ...data, credentials: "", phone: null }, { logoUrl: LOGO });
    expect(minimal).toContain(">Jordan Morgan<");
    expect(minimal).not.toContain("tel:");
    expect(minimal).not.toContain("Morgan,");
  });

  it("escapes user input", () => {
    const evil = generateSignatureHtml(
      {
        ...data,
        firstName: '<img src=x onerror="alert(1)">',
        credentials: "A&B",
        title: "</td><script>alert(1)</script>",
        email: 'x"onmouseover="alert(1)@example.com',
      },
      { logoUrl: LOGO },
    );
    expect(evil).not.toContain("<script>");
    expect(evil).not.toContain("<img src=x");
    expect(evil).not.toContain('"onmouseover');
    expect(evil).toContain("A&amp;B");
    expect(evil).toContain("&lt;script&gt;");
  });
});

describe("plain text and download", () => {
  const data = toSignatureData(valid)!;
  it("builds a plain-text signature", () => {
    expect(generateSignaturePlainText(data)).toBe(
      "Jordan Morgan, LPCC\nCounselor\nAscendence Health Services\njordan@example.com\n(216) 555-0100\nascendencehealth.com",
    );
    expect(generateSignaturePlainText({ ...data, phone: null, credentials: "" })).not.toMatch(/\n\n|,/);
  });
  it("builds a standalone HTML document", () => {
    const doc = generateStandaloneHtml(data, { logoUrl: LOGO });
    expect(doc.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(doc).toContain('<meta charset="utf-8">');
    expect(doc).toContain(generateSignatureHtml(data, { logoUrl: LOGO }));
  });
  it("creates a safe file name", () => {
    expect(signatureFileName({ ...data, firstName: "José", lastName: "O'Neil" })).toBe(
      "ascendence-signature-jose-o-neil.html",
    );
  });
});

describe("refinements", () => {
  const data = toSignatureData(valid)!;
  const html = generateSignatureHtml(data, { logoUrl: LOGO });
  it("renders ASCENDENCE in charcoal (black)", () => {
    expect(html).toMatch(/color:#1C1C1C;[^"]*">ASCENDENCE</);
  });
  it("links the website text to ascendencehealth.com in a new tab", () => {
    expect(html).toMatch(
      /<a href="https:\/\/ascendencehealth\.com" target="_blank" rel="noopener noreferrer" style="[^"]*">ascendencehealth\.com<\/a>/,
    );
  });
});
