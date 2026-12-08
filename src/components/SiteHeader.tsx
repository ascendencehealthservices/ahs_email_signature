import { BrandMark } from "@/components/BrandMark";

export function SiteHeader() {
  return (
    <header className="px-4 pb-8 pt-10 sm:px-6 sm:pt-12">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div aria-hidden="true">
          <BrandMark />
        </div>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">
          Email Signature Generator
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Create your official Ascendence Health Services email signature. Enter your information below, preview
          your signature, and follow the instructions to add it to Outlook.
        </p>
      </div>
    </header>
  );
}
