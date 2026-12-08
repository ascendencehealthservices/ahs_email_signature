export type CopyMethod = "clipboard-api" | "selection";

/**
 * Copies rendered rich text (text/html + text/plain) to the clipboard.
 *
 * 1. Async Clipboard API with ClipboardItem (modern browsers, secure context).
 * 2. Fallback: render the HTML off-screen, select it and run the legacy copy
 *    command. A `copy` listener supplies exact HTML and plain text where the
 *    browser allows; otherwise the selected rendered content is copied.
 *
 * Throws if neither method succeeds.
 */
export async function copyRichText(html: string, text: string): Promise<CopyMethod> {
  if (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof window.ClipboardItem !== "undefined" &&
    navigator.clipboard?.write
  ) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" }),
        }),
      ]);
      return "clipboard-api";
    } catch {
      // Fall through to the selection-based fallback.
    }
  }

  if (copyViaSelection(html, text)) return "selection";
  throw new Error("Copy to clipboard is not available in this browser.");
}

function copyViaSelection(html: string, text: string): boolean {
  if (typeof document === "undefined") return false;
  const selection = window.getSelection();
  if (!selection) return false;

  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.style.position = "fixed";
  container.style.left = "-10000px";
  container.style.top = "0";
  container.style.opacity = "0";
  container.style.pointerEvents = "none";
  // Rendered on a plain white background so computed styles copied by the
  // browser match the exported signature.
  container.style.background = "#ffffff";
  container.style.color = "#000000";
  container.innerHTML = html;
  document.body.appendChild(container);

  const previousRanges: Range[] = [];
  for (let i = 0; i < selection.rangeCount; i++) previousRanges.push(selection.getRangeAt(i));

  const onCopy = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData("text/html", html);
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
  };

  let ok = false;
  try {
    const range = document.createRange();
    range.selectNodeContents(container);
    selection.removeAllRanges();
    selection.addRange(range);
    document.addEventListener("copy", onCopy);
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  } finally {
    document.removeEventListener("copy", onCopy);
    selection.removeAllRanges();
    previousRanges.forEach((r) => selection.addRange(r));
    container.remove();
  }
  return ok;
}

/** Selects the contents of an element so the user can copy it manually. */
export function selectElementContents(element: HTMLElement): void {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
}

export function downloadTextFile(fileName: string, contents: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
