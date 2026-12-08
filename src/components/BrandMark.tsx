import { COMPANY } from "@/config/brand";

/**
 * Ascendence brand lockup for the web application: the official symbol
 * (unaltered SVG) with the company name set as live text.
 */
export function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  const small = size === "sm";
  return (
    <div className="flex flex-col items-center text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG brand asset, shown unmodified */}
      <img
        src="/images/ascendence-symbol.svg"
        alt=""
        width={small ? 48 : 88}
        height={small ? 34 : 62}
        className={small ? "h-[34px] w-12" : "h-[62px] w-[88px]"}
      />
      <span
        className={`font-serif text-charcoal ${small ? "mt-1.5 text-sm tracking-[0.22em]" : "mt-3 text-2xl tracking-[0.24em]"}`}
      >
        {COMPANY.wordmarkPrimary}
      </span>
      <span
        className={`font-sans font-medium text-gold ${small ? "text-[9px] tracking-[0.3em]" : "mt-1 text-[11px] tracking-[0.34em]"}`}
      >
        {COMPANY.wordmarkSecondary}
      </span>
      <span className="sr-only">{COMPANY.name}</span>
    </div>
  );
}
