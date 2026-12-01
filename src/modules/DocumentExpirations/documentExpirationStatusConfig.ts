import type { StatusVariant } from "../../common/status";
import type { ExpiringDocumentStatus } from "../../data/types";

export const documentExpirationStatusMetadata: Record<
  ExpiringDocumentStatus,
  { label: string; variant: StatusVariant }
> = {
  expired: { label: "Vencido", variant: "danger" },
  upcoming: { label: "Próximo a vencer", variant: "warning" },
  valid: { label: "Vigente", variant: "success" },
};
