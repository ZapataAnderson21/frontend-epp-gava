import type { QuotationStatus, QuotationType } from "../../data/types";
import type { EditableStatusOption, StatusVariant } from "../../common/status";

export const QUOTATION_TYPE_LABELS: Record<QuotationType, string> = {
  works: "Obras",
  services: "Servicios",
  consulting: "Consultorías",
};

export const QUOTATION_TYPE_OPTIONS = (
  Object.entries(QUOTATION_TYPE_LABELS) as Array<[QuotationType, string]>
).map(([value, label]) => ({ value, label }));

export const QUOTATION_TYPE_FILTER_OPTIONS = [
  { value: "all", label: "Todos los tipos" },
  ...QUOTATION_TYPE_OPTIONS,
] as const;

export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  draft: "Borrador",
  sent: "Enviada",
  approved: "Aprobada",
  accepted: "Aceptada",
};

interface QuotationStatusMetadata {
  value: QuotationStatus;
  label: string;
  variant: StatusVariant;
}

export const QUOTATION_STATUS_METADATA: Record<
  QuotationStatus,
  QuotationStatusMetadata
> = {
  draft: { value: "draft", label: "Borrador", variant: "neutral" },
  sent: { value: "sent", label: "Enviada", variant: "info" },
  approved: { value: "approved", label: "Aprobada", variant: "success" },
  accepted: { value: "accepted", label: "Aceptada", variant: "success" },
};

export const QUOTATION_STATUS_OPTIONS = (
  Object.entries(QUOTATION_STATUS_LABELS) as Array<[QuotationStatus, string]>
).map(([value, label]) => ({ value, label }));

export const QUOTATION_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "Todos los estados" },
  ...QUOTATION_STATUS_OPTIONS,
] as const;

export function getQuotationTypeLabel(type?: QuotationType | null) {
  return type ? QUOTATION_TYPE_LABELS[type] : "—";
}

export function getQuotationStatusMetadata(status: QuotationStatus) {
  return QUOTATION_STATUS_METADATA[status];
}

export function getQuotationStatusOptions(
  current: QuotationStatus,
): EditableStatusOption<QuotationStatus>[] {
  return QUOTATION_STATUS_OPTIONS.filter(
    (option) => option.value !== current,
  ).map((option) => ({
    ...option,
    variant: QUOTATION_STATUS_METADATA[option.value].variant,
  }));
}
