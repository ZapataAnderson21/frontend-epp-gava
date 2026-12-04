import type { EditableStatusOption, StatusVariant } from "../../common/status";
import type { PurchaseOrderStatus } from "../../data/types";

interface PurchaseOrderStatusMetadata {
  value: PurchaseOrderStatus;
  label: string;
  variant: StatusVariant;
}

export const PURCHASE_ORDER_STATUS_METADATA: Record<
  PurchaseOrderStatus,
  PurchaseOrderStatusMetadata
> = {
  pending: { value: "pending", label: "Pendiente", variant: "warning" },
  authorized: { value: "authorized", label: "Autorizada", variant: "info" },
  delivered: { value: "delivered", label: "Entregada", variant: "success" },
  cancelled: { value: "cancelled", label: "Cancelada", variant: "danger" },
};

const PURCHASE_ORDER_STATUS_ALIASES: Record<string, PurchaseOrderStatus> = {
  pending: "pending",
  pendiente: "pending",
  authorized: "authorized",
  autorizada: "authorized",
  delivered: "delivered",
  entregada: "delivered",
  cancelled: "cancelled",
  cancelada: "cancelled",
};

export function getPurchaseOrderStatusMetadata(status: string) {
  const value =
    PURCHASE_ORDER_STATUS_ALIASES[status.trim().toLocaleLowerCase("es-PE")];
  return value
    ? PURCHASE_ORDER_STATUS_METADATA[value]
    : { value: undefined, label: status, variant: "neutral" as const };
}

export function getPurchaseOrderStatusOptions(
  status: string,
  can: (permission: string) => boolean,
): EditableStatusOption<PurchaseOrderStatus>[] {
  const current = getPurchaseOrderStatusMetadata(status).value;
  if (current === "pending") {
    return [
      can("orders.authorize")
        ? PURCHASE_ORDER_STATUS_METADATA.authorized
        : null,
      can("orders.authorize") ? PURCHASE_ORDER_STATUS_METADATA.cancelled : null,
    ].filter(
      (option): option is PurchaseOrderStatusMetadata => option !== null,
    );
  }
  if (current === "authorized") {
    return [
      can("orders.authorize") ? PURCHASE_ORDER_STATUS_METADATA.pending : null,
      can("orders.manage") ? PURCHASE_ORDER_STATUS_METADATA.delivered : null,
      can("orders.authorize") ? PURCHASE_ORDER_STATUS_METADATA.cancelled : null,
    ].filter(
      (option): option is PurchaseOrderStatusMetadata => option !== null,
    );
  }
  return [];
}
