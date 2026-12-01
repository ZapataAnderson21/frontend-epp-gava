import type { EditableStatusOption, StatusVariant } from "../../common/status";

export type RequestStatusValue =
  | "draft"
  | "inProgress"
  | "reviewed"
  | "approved"
  | "rejected"
  | "addressed"
  | "completed";

interface RequestStatusMetadata {
  value: RequestStatusValue;
  label: string;
  variant: StatusVariant;
}

export const REQUEST_STATUS_METADATA: Record<
  RequestStatusValue,
  RequestStatusMetadata
> = {
  draft: { value: "draft", label: "Borrador", variant: "neutral" },
  inProgress: {
    value: "inProgress",
    label: "En progreso",
    variant: "info",
  },
  reviewed: { value: "reviewed", label: "Revisada", variant: "warning" },
  approved: { value: "approved", label: "Aprobada", variant: "success" },
  rejected: { value: "rejected", label: "Rechazada", variant: "danger" },
  addressed: { value: "addressed", label: "Atendida", variant: "info" },
  completed: {
    value: "completed",
    label: "Completada",
    variant: "success",
  },
};

const REQUEST_STATUS_ALIASES = Object.values(REQUEST_STATUS_METADATA).reduce(
  (aliases, metadata) => {
    aliases[metadata.value.toLocaleLowerCase("es-PE")] = metadata.value;
    aliases[metadata.label.toLocaleLowerCase("es-PE")] = metadata.value;
    return aliases;
  },
  {} as Record<string, RequestStatusValue>,
);

export function getRequestStatusMetadata(status: string) {
  const value =
    REQUEST_STATUS_ALIASES[status.trim().toLocaleLowerCase("es-PE")];
  return value
    ? REQUEST_STATUS_METADATA[value]
    : { value: undefined, label: status, variant: "neutral" as const };
}

interface RequestStatusContext {
  requesterId: number;
  currentUserId?: number;
  can: (permission: string) => boolean;
}

export function getRequestStatusOptions(
  status: string,
  { requesterId, currentUserId, can }: RequestStatusContext,
): EditableStatusOption<RequestStatusValue>[] {
  const current = getRequestStatusMetadata(status).value;
  const isRequester = requesterId === currentUserId;
  const options: EditableStatusOption<RequestStatusValue>[] = [];

  if (current === "draft" && isRequester && can("requests.manage")) {
    options.push(REQUEST_STATUS_METADATA.inProgress);
  }
  if (current === "inProgress" && can("requests.review")) {
    options.push(REQUEST_STATUS_METADATA.reviewed);
  }
  if (current === "reviewed" && can("requests.approve")) {
    options.push(REQUEST_STATUS_METADATA.approved);
  }
  if (
    current &&
    ["inProgress", "reviewed", "approved"].includes(current) &&
    can("requests.approve")
  ) {
    options.push(REQUEST_STATUS_METADATA.rejected);
  }
  if (current === "approved" && can("requests.attend")) {
    options.push(REQUEST_STATUS_METADATA.addressed);
  }
  if (current === "addressed" && isRequester && can("requests.manage")) {
    options.push(REQUEST_STATUS_METADATA.completed);
  }

  return options;
}
