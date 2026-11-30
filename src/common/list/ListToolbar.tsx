import type { ReactNode } from "react";

interface ListToolbarProps {
  search?: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  hasActiveFilters?: boolean;
  onClear?: () => void;
  clearLabel?: string;
  ariaLabel?: string;
}

export default function ListToolbar({
  search,
  filters,
  actions,
  hasActiveFilters = false,
  onClear,
  clearLabel = "Limpiar filtros",
  ariaLabel = "Herramientas del listado",
}: ListToolbarProps) {
  return (
    <section
      aria-label={ariaLabel}
      className="mb-4 flex min-h-10 w-full min-w-0 flex-col gap-3 md:flex-row md:items-end md:justify-between"
    >
      {search ? <div className="min-w-0 flex-1">{search}</div> : <span />}
      <div className="flex min-w-0 flex-wrap items-end gap-3 md:justify-end [&_button]:h-10 [&_input:not([type=checkbox]):not([type=radio])]:h-10 [&_select]:h-10">
        {filters}
        {actions}
        {hasActiveFilters && onClear ? (
          <button
            type="button"
            onClick={onClear}
            className="rounded-md px-3 text-sm font-semibold text-[#0047a3] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047a3]"
          >
            {clearLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}

