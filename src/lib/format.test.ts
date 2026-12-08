import { describe, expect, it } from "vitest";
import { cleanText, formatCredentials, formatDisplayName, isValidEmail, parseUsPhone } from "./format";
import { escapeHtml } from "./escape";

describe("cleanText", () => {
  it("trims and collapses whitespace", () => {
    expect(cleanText("  Jordan   Lee \t")).toBe("Jordan Lee");
  });
});

describe("formatCredentials", () => {
  it.each([
    ["LPCC", "LPCC"],
    ["LPCC-S", "LPCC-S"],
    ["APRN, PMHNP-BC", "APRN, PMHNP-BC"],
    ["  APRN ,PMHNP-BC,, ", "APRN, PMHNP-BC"],
    [",,", ""],
    ["", ""],
  ])("%j -> %j", (input, expected) => {
    expect(formatCredentials(input)).toBe(expected);
  });
});

describe("formatDisplayName", () => {
  it("adds a comma before credentials", () => {
    expect(formatDisplayName("Jordan", "Morgan", "LPCC")).toBe("Jordan Morgan, LPCC");
  });
  it("omits the comma without credentials", () => {
    expect(formatDisplayName(" Jordan ", " Morgan ", "  ")).toBe("Jordan Morgan");
  });
  it("supports multiple credentials", () => {
    expect(formatDisplayName("Sam", "Lee", "APRN,PMHNP-BC")).toBe("Sam Lee, APRN, PMHNP-BC");
  });
});

describe("parseUsPhone", () => {
  it.each(["2165550100", "216-555-0100", "(216) 555-0100", "+1 216 555 0100", "1.216.555.0100"])(
    "formats %s",
    (input) => {
      expect(parseUsPhone(input)).toEqual({ display: "(216) 555-0100", e164: "+12165550100" });
    },
  );
  it.each(["555-0100", "21655501000", "0165550100", "2161550100", "abc"])("rejects %s", (input) => {
    expect(parseUsPhone(input)).toBeNull();
  });
});

describe("isValidEmail", () => {
  it.each(["jordan@ascendencehealth.com", "j.morgan+test@example.co"])("accepts %s", (e) => {
    expect(isValidEmail(e)).toBe(true);
  });
  it.each(["jordan", "jordan@", "@example.com", "jordan@example", "a b@example.com", "a..b@example.com", "<x>@example.com"])(
    "rejects %s",
    (e) => {
      expect(isValidEmail(e)).toBe(false);
    },
  );
});

describe("escapeHtml", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<script>"x" & 'y'</script>`)).toBe(
      "&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;",
    );
  });
});
