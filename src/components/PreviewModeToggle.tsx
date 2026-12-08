"use client";

export type PreviewMode = "light" | "dark";

const OPTIONS: { value: PreviewMode; label: string }[] = [
  { value: "light", label: "Light Mode" },
  { value: "dark", label: "Dark Mode" },
];

export function PreviewModeToggle({ value, onChange }: { value: PreviewMode; onChange: (mode: PreviewMode) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Preview background</legend>
      <div className="inline-flex rounded-lg border border-line bg-page p-1">
        {OPTIONS.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={`relative cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                checked ? "bg-white text-charcoal shadow-sm ring-1 ring-line" : "text-muted hover:text-charcoal"
              }`}
            >
              <input
                type="radio"
                name="preview-mode"
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
