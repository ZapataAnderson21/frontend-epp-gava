import type { KeyboardEvent } from "react";

export type SummaryCurrency = "PEN" | "USD";

interface CurrencyToggleProps {
  currency: SummaryCurrency;
  onChange: (currency: SummaryCurrency) => void;
}

const OPTIONS: Array<{
  currency: SummaryCurrency;
  flag: string;
  label: string;
}> = [
  { currency: "PEN", flag: "🇵🇪", label: "Soles" },
  { currency: "USD", flag: "🇺🇸", label: "Dólares" },
];

export default function CurrencyToggle({
  currency,
  onChange,
}: CurrencyToggleProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (["ArrowLeft", "ArrowUp", "Home"].includes(event.key)) {
      event.preventDefault();
      onChange("PEN");
    }

    if (["ArrowRight", "ArrowDown", "End"].includes(event.key)) {
      event.preventDefault();
      onChange("USD");
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Moneda del resumen económico"
      className="relative grid h-10 min-w-60 grid-cols-2 rounded-full bg-slate-100 p-1"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full border border-[#0047A3] bg-white motion-safe:transition-transform motion-safe:duration-200 ${
          currency === "USD" ? "translate-x-full" : "translate-x-0"
        }`}
      />

      {OPTIONS.map((option) => {
        const selected = currency === option.currency;

        return (
          <button
            key={option.currency}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.currency)}
            onKeyDown={handleKeyDown}
            className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#0047A3] focus-visible:ring-offset-2 ${
              selected ? "text-[#0047A3]" : "text-slate-500"
            }`}
          >
            <span aria-hidden="true">{option.flag}</span>
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
