import { BrandMark } from "@/components/BrandMark";
import { COMPANY } from "@/config/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center sm:px-6">
        <div aria-hidden="true">
          <BrandMark size="sm" />
        </div>
        <p className="text-sm text-muted">
          {COMPANY.name} <span aria-hidden="true">|</span> Internal Employee Resource
        </p>
        <a
          href={COMPANY.websiteUrl}
          className="rounded text-sm font-medium text-gold underline-offset-4 hover:underline"
        >
          {COMPANY.websiteLabel}
        </a>
      </div>
    </footer>
  );
}
