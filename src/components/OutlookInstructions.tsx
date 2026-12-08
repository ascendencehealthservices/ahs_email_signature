import { OUTLOOK_INSTRUCTIONS } from "@/config/outlook-instructions";

export function OutlookInstructions() {
  return (
    <section aria-labelledby="instructions-heading" className="mt-12">
      <h2 id="instructions-heading" className="text-2xl font-semibold tracking-tight text-charcoal">
        How to Add Your Signature to Outlook
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
        Choose the version of Outlook you use. Menu names may vary slightly depending on your Outlook version.
      </p>

      <div className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card shadow-sm">
        {OUTLOOK_INSTRUCTIONS.map((set, index) => (
          <details key={set.id} className="group" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium text-charcoal hover:bg-page focus-visible:bg-page sm:px-6 [&::-webkit-details-marker]:hidden">
              {set.title}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className="h-5 w-5 flex-none fill-muted transition-transform group-open:rotate-180"
              >
                <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
              </svg>
            </summary>
            <ol className="space-y-2.5 px-5 pb-6 pt-1 sm:px-6">
              {set.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-[15px] leading-relaxed text-charcoal">
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-gold-light/35 text-xs font-semibold text-[#6e4719]"
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-card px-5 py-4 text-sm leading-relaxed text-charcoal sm:px-6">
        <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 flex-none fill-gold">
          <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm.75 11.5a.75.75 0 0 1-1.5 0v-4a.75.75 0 0 1 1.5 0v4ZM10 7.25a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
        </svg>
        <p>
          <strong className="font-semibold">Tip:</strong> after installing your signature, send yourself a test email
          to confirm it looks correct. If the logo doesn&apos;t appear, check that images are allowed to load in your
          email application.
        </p>
      </div>
    </section>
  );
}
