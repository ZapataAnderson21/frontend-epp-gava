import type { EditableStatusOption, StatusVariant } from "../../common/status";

export type ProjectStatusValue = "active" | "inactive" | "completed";

interface ProjectStatusMetadata {
  value: ProjectStatusValue;
  label: string;
  variant: StatusVariant;
}

export const PROJECT_STATUS_METADATA: Record<
  ProjectStatusValue,
  ProjectStatusMetadata
> = {
  active: { value: "active", label: "Activo", variant: "success" },
  inactive: { value: "inactive", label: "Inactivo", variant: "neutral" },
  completed: { value: "completed", label: "Completado", variant: "success" },
};

const PROJECT_STATUS_ALIASES: Record<string, ProjectStatusValue> = {
  active: "active",
  activo: "active",
  inactive: "inactive",
  inactivo: "inactive",
  completed: "completed",
  completado: "completed",
};

export function getProjectStatusMetadata(status: string) {
  const value =
    PROJECT_STATUS_ALIASES[status.trim().toLocaleLowerCase("es-PE")];
  return value
    ? PROJECT_STATUS_METADATA[value]
    : { value: undefined, label: status, variant: "neutral" as const };
}

export function getProjectStatusOptions(
  status: string,
): EditableStatusOption<ProjectStatusValue>[] {
  const current = getProjectStatusMetadata(status).value;
  if (current === "active") return [PROJECT_STATUS_METADATA.inactive];
  if (current === "inactive") return [PROJECT_STATUS_METADATA.active];
  return [];
}
