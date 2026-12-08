"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import type { PreviewMode } from "@/components/PreviewModeToggle";

interface SignaturePreviewProps {
  /** Signature HTML from generateSignatureHtml (all user values are escaped). */
  html: string;
  mode: PreviewMode;
}

/**
 * Renders the generated signature exactly as exported. In dark mode, the
 * surface and a CSS-only text-colour simulation are applied around it; the
 * signature markup itself is identical in both modes. On narrow screens the
 * preview is scaled down visually to fit; the exported signature is unchanged.
 */
export const SignaturePreview = forwardRef<HTMLDivElement, SignaturePreviewProps>(function SignaturePreview(
  { html, mode },
  ref,
) {
  const dark = mode === "dark";
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const available = frame.clientWidth;
      // Undo any zoom already applied so the natural width is measured.
      const natural = content.getBoundingClientRect().width / (parseFloat(content.style.zoom) || 1);
      setScale(natural > available && natural > 0 ? Math.max(0.5, available / natural) : 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    observer.observe(content);
    update();
    return () => observer.disconnect();
  }, [html]);

  return (
    <div
      className={`rounded-lg border px-4 py-7 sm:px-7 ${dark ? "signature-dark border-[#333] bg-[#1F1F1F]" : "border-line bg-white"}`}
    >
      <div ref={frameRef} className="w-full overflow-hidden">
        <div
          ref={(node) => {
            contentRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          className="signature-surface w-max"
          style={scale < 1 ? { zoom: scale } : undefined}
          aria-label="Email signature preview"
          role="region"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      {scale < 1 && (
        <p className={`mt-4 text-xs ${dark ? "text-[#bdbdbd]" : "text-muted"}`}>Scaled down to fit your screen.</p>
      )}
    </div>
  );
});
