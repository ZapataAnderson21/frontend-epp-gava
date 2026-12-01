import { ChevronDown, LoaderCircle } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import StatusBadge, { type StatusVariant } from "./StatusBadge";

export interface EditableStatusOption<T extends string = string> {
  value: T;
  label: string;
  variant: StatusVariant;
  disabled?: boolean;
  reason?: string;
}

interface EditableStatusBadgeProps<T extends string = string> {
  label: string;
  variant: StatusVariant;
  options: readonly EditableStatusOption<T>[];
  onChange: (option: EditableStatusOption<T>) => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  disabledReason?: string;
  ariaLabel?: string;
  confirmChange?: (
    option: EditableStatusOption<T>,
  ) => boolean | Promise<boolean>;
}

export default function EditableStatusBadge<T extends string = string>({
  label,
  variant,
  options,
  onChange,
  disabled = false,
  loading = false,
  disabledReason,
  ariaLabel,
  confirmChange,
}: EditableStatusBadgeProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const isDisabled = disabled || loading || pending || options.length === 0;

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({ top: rect.bottom + 4, left: rect.left });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const close = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const closeOnScroll = () => setIsOpen(false);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnScroll);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnScroll);
      window.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [isOpen]);

  if (disabled || options.length === 0) {
    return (
      <StatusBadge label={label} variant={variant} title={disabledReason} />
    );
  }

  const selectOption = async (option: EditableStatusOption<T>) => {
    if (isDisabled || option.disabled) return;
    const confirmed = confirmChange ? await confirmChange(option) : true;
    if (!confirmed) return;

    setPending(true);
    try {
      await onChange(option);
      setIsOpen(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel ?? `Cambiar estado: ${normalizeForAria(label)}`}
        aria-haspopup="listbox"
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-busy={loading || pending}
        disabled={isDisabled}
        onClick={() => setIsOpen((current) => !current)}
        className="rounded-full text-left transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0047A3] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <StatusBadge
          label={label}
          variant={variant}
          trailing={
            loading || pending ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-3 animate-spin"
              />
            ) : (
              <ChevronDown aria-hidden="true" className="size-3" />
            )
          }
        />
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            aria-label="Estados disponibles"
            className="fixed z-[9999] min-w-40 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            style={{ top: position.top, left: position.left }}
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected="false"
                title={option.reason}
                disabled={isDisabled || option.disabled}
                onClick={() => void selectOption(option)}
                className="flex w-full items-center px-2 py-1.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <StatusBadge label={option.label} variant={option.variant} />
              </button>
            ))}
          </div>,
          document.body,
        )}
    </span>
  );
}

function normalizeForAria(label: string) {
  return label.replace(/[_-]+/g, " ").trim();
}
