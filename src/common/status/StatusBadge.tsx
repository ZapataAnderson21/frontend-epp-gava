import type { ReactNode } from "react";

export type StatusVariant =
  "success" | "info" | "warning" | "danger" | "neutral";

export const STATUS_VARIANT_STYLES: Record<
  StatusVariant,
  { background: string; text: string; indicator: string }
> = {
  success: { background: "#EAF6EE", text: "#166534", indicator: "#16803C" },
  info: { background: "#EAF2FF", text: "#1D4ED8", indicator: "#2563EB" },
  warning: { background: "#FFF3DC", text: "#92400E", indicator: "#D97706" },
  danger: { background: "#FDECEC", text: "#991B1B", indicator: "#DC2626" },
  neutral: { background: "#F1F5F9", text: "#475569", indicator: "#64748B" },
};

export function normalizeStatusLabel(label: string) {
  const normalized = label
    .replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("es-PE");

  return normalized
    ? `${normalized.charAt(0).toLocaleUpperCase("es-PE")}${normalized.slice(1)}`
    : "—";
}

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  trailing?: ReactNode;
  title?: string;
  className?: string;
}

export default function StatusBadge({
  label,
  variant = "neutral",
  trailing,
  title,
  className = "",
}: StatusBadgeProps) {
  const colors = STATUS_VARIANT_STYLES[variant];

  return (
    <span
      title={title}
      className={`inline-flex h-6 max-w-full items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold leading-none ${className}`}
      style={{ backgroundColor: colors.background, color: colors.text }}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: colors.indicator }}
      />
      <span className="truncate">{normalizeStatusLabel(label)}</span>
      {trailing ? <span className="shrink-0">{trailing}</span> : null}
    </span>
  );
}
