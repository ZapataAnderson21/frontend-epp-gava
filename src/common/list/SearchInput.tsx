import { Search, X } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder,
  ariaLabel = placeholder,
  disabled,
  className = "",
}: SearchInputProps) {
  return (
    <label className={`relative block w-full md:max-w-xl ${className}`}>
      <span className="sr-only">{ariaLabel}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        disabled={disabled}
        className="h-10 w-full rounded-md border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm outline-none transition-colors placeholder:text-gray-400 focus:border-[#0047a3] focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={`Limpiar ${ariaLabel.toLowerCase()}`}
          className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-[#0047a3]"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </label>
  );
}

