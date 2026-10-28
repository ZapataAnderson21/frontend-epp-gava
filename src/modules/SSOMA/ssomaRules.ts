import type {
  SsomaTalkDraft,
  SsomaTalkQuery,
  SsomaTalkStatus,
  SsomaWorkerAvailability,
  SsomaSignatureResult,
  SsomaTalk,
  SsomaDocumentVersionSummary,
  SsomaRevisionDraft,
  SsomaAuditEvent,
  SsomaProjectSummary,
} from "./ssomaTypes.js";

export const SSOMA_PERMISSION_NAMES = [
  "view", "manage", "sign", "invalidate", "close", "revise", "void", "export", "audit",
] as const;

export const SSOMA_ROUTE_PATHS = {
  list: "ssoma",
  create: "ssoma/new",
  edit: "ssoma/:id/edit",
  detail: "ssoma/:id",
} as const;

export type SsomaPermissionFlags = Record<(typeof SSOMA_PERMISSION_NAMES)[number], boolean>;

export function ssomaPermissionFlags(hasPermission: (permission: string) => boolean): SsomaPermissionFlags {
  return Object.fromEntries(SSOMA_PERMISSION_NAMES.map((name) => [name, hasPermission(`ssoma.${name}`)])) as SsomaPermissionFlags;
}

export const TALK_STATUSES: SsomaTalkStatus[] = [
  "draft",
  "inProgress",
  "open",
  "closing",
  "closed",
  "voided",
  "annulled",
];

export function buildTalkQuery(query: SsomaTalkQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  for (const key of ["search", "projectId", "status", "dateFrom", "dateTo"] as const) {
    const value = query[key];
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params;
}

export function buildAuditQuery(page: number, pageSize = 20): URLSearchParams {
  return new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
}

export function validateTalkDraft(draft: SsomaTalkDraft): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(draft.projectId) || draft.projectId < 1)
    errors.push("Selecciona un proyecto.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.talkDate) || Number.isNaN(Date.parse(`${draft.talkDate}T00:00:00Z`)) || new Date(`${draft.talkDate}T00:00:00Z`).toISOString().slice(0, 10) !== draft.talkDate)
    errors.push("Ingresa una fecha válida.");
  if (!draft.topic.trim()) errors.push("El tema es obligatorio.");
  if (draft.topic.length > 500) errors.push("El tema admite hasta 500 caracteres.");
  if (draft.activityType === "OTHER") {
    if (!draft.otherActivityText?.trim()) errors.push("El detalle de otros es obligatorio.");
    if ((draft.otherActivityText?.length ?? 0) > 12) errors.push("El detalle de otros admite hasta 12 caracteres.");
  } else if (draft.otherActivityText?.trim()) {
    errors.push("El detalle solo se permite para la actividad Otros.");
  }
  if (draft.trainer && draft.trainer.length > 200) errors.push("El facilitador admite hasta 200 caracteres.");
  if (draft.scheduledTime && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(draft.scheduledTime))
    errors.push("La hora debe tener formato HH:mm.");
  if (draft.durationMinutes !== null && draft.durationMinutes !== undefined && (!Number.isInteger(draft.durationMinutes) || draft.durationMinutes < 1 || draft.durationMinutes > 1440))
    errors.push("La duración debe estar entre 1 y 1440 minutos.");
  return errors;
}

export function mergeTalkProjectOptions(
  activeProjects: SsomaProjectSummary[],
  currentProject: SsomaProjectSummary | null,
): SsomaProjectSummary[] {
  if (!currentProject || activeProjects.some((project) => project.projectId === currentProject.projectId))
    return activeProjects;
  return [currentProject, ...activeProjects];
}

export function normalizeScheduledTimeForInput(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (timePattern.test(value)) return value;
  const isoTime = value.match(/^\d{4}-\d{2}-\d{2}T((?:[01]\d|2[0-3]):[0-5]\d)(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:0\d|1\d|2[0-3]):[0-5]\d)?$/);
  return isoTime?.[1] ?? "";
}

export function scheduledTimeForPayload(value: string | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error("La hora de la revisión debe tener formato HH:mm.");
  }
  return value;
}

export function talkFormLoadPhase(input: {
  talkId: number | null;
  loadingTalk: boolean;
  projectsLoading: boolean;
  hydrated: boolean;
  loadError: string;
}): "loading" | "error" | "ready" {
  if (input.talkId && !input.loadingTalk && input.loadError) return "error";
  if (input.loadingTalk || input.projectsLoading || !input.hydrated) return "loading";
  return "ready";
}

export function getAttendanceProgress(statuses: string[]) {
  const signed = statuses.filter((status) => status === "SIGNED").length;
  const participants = statuses.filter((status) => !["REMOVED", "VOIDED"].includes(status)).length;
  return { signed, participants, percent: participants ? Math.round((signed / participants) * 100) : 0 };
}

export function buildWorkerQuery(search: string, page: number, pageSize = 25): URLSearchParams {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  const normalizedSearch = search.trim();
  if (normalizedSearch) params.set("search", normalizedSearch);
  return params;
}

export function buildAvailabilityQuery(date: string, workerIds: number[]): URLSearchParams {
  if (workerIds.length < 1 || workerIds.length > 100) {
    throw new Error("Consulta entre 1 y 100 trabajadores por vez.");
  }
  if (workerIds.some((id) => !Number.isSafeInteger(id) || id < 1) || new Set(workerIds).size !== workerIds.length) {
    throw new Error("La consulta contiene identificadores inválidos.");
  }
  return new URLSearchParams({ date, workerIds: workerIds.join(",") });
}

export function availabilityByWorkerId(items: SsomaWorkerAvailability[]) {
  return new Map(items.map((item) => [item.workerId, item.available]));
}

export function eligibleSsomaWorkerIds(
  visibleWorkerIds: number[],
  availability: Map<number, boolean>,
  existingWorkerIds: Set<number>,
): number[] {
  return visibleWorkerIds.filter(
    (workerId) => availability.get(workerId) === true && !existingWorkerIds.has(workerId),
  );
}

export function toggleEligibleWorkerSelection(
  selectedWorkerIds: Set<number>,
  eligibleWorkerIds: number[],
): Set<number> {
  const next = new Set(selectedWorkerIds);
  const allSelected = eligibleWorkerIds.length > 0 && eligibleWorkerIds.every((id) => next.has(id));
  eligibleWorkerIds.forEach((id) => {
    if (allSelected) next.delete(id);
    else next.add(id);
  });
  return next;
}

export function eligibleSelectionState(
  selectedWorkerIds: Set<number>,
  eligibleWorkerIds: number[],
) {
  const selectedCount = eligibleWorkerIds.filter((id) => selectedWorkerIds.has(id)).length;
  return {
    checked: eligibleWorkerIds.length > 0 && selectedCount === eligibleWorkerIds.length,
    indeterminate: selectedCount > 0 && selectedCount < eligibleWorkerIds.length,
  };
}

export function canSignAttendance(talkStatus: SsomaTalkStatus, attendanceStatus: string) {
  return (talkStatus === "inProgress" || talkStatus === "open") && attendanceStatus === "PENDING";
}

export function signatureLifecycleGuidance(talkStatus: SsomaTalkStatus, pendingCount: number): string | null {
  if (pendingCount <= 0) return null;
  if (talkStatus === "draft") return "Inicia la charla para habilitar la recolección de firmas";
  if (talkStatus === "inProgress") return "Registra las firmas pendientes; luego abre la charla para continuar el seguimiento.";
  if (talkStatus === "open") return "Registra la firma de cada participante pendiente en la lista.";
  return null;
}

export function canCloseTalk(talkStatus: SsomaTalkStatus) {
  return talkStatus === "open";
}

export async function runExclusively<T>(
  lock: { current: boolean },
  operation: () => Promise<T>,
): Promise<{ started: boolean; value?: T }> {
  if (lock.current) return { started: false };
  lock.current = true;
  try {
    return { started: true, value: await operation() };
  } finally {
    lock.current = false;
  }
}

export function safeSsomaErrorMessage(error: unknown, action: "availability" | "participants" | "signature" | "close" | "invalidate") {
  const status = typeof error === "object" && error !== null && "statusCode" in error
    ? Number((error as { statusCode: unknown }).statusCode)
    : 0;
  if (status === 413 && action === "signature") {
    return "La firma supera el límite de 1 MB. Limpia el trazo e intenta con una firma más sencilla.";
  }
  if (status === 403) return "Tu rol no tiene permiso para realizar esta acción SSOMA.";
  if (status === 409 && action === "availability") {
    return "La disponibilidad cambió. Actualiza los resultados antes de agregar participantes.";
  }
  if (status === 409 && action === "participants") {
    return "Uno o más participantes ya tienen una asistencia activa en esta fecha. Actualiza la disponibilidad y revisa la selección.";
  }
  if (status === 409 && action === "signature") {
    return "La charla o la asistencia cambió y ya no permite registrar esta firma. Actualiza la charla antes de continuar.";
  }
  if (status === 409 && action === "close") {
    return "El servidor no confirmó el cierre. Se actualizará el estado y podrás reintentar con la misma clave.";
  }
  if (status === 409 && action === "invalidate") {
    return "La charla o la asistencia cambió y ya no permite invalidarla en este estado. Actualiza los datos antes de continuar.";
  }
  if (status === 413 && action === "close") {
    return "El servidor rechazó la solicitud de cierre por su tamaño. No se confirmó el cierre.";
  }
  return error instanceof Error ? error.message : "Ocurrió un error en la solicitud SSOMA.";
}

export function isConfirmedClosedTalk(status: SsomaTalkStatus) {
  return status === "closed";
}

export function canSubmitSignature(isEmpty: boolean) {
  return !isEmpty;
}

export function signatureBlobError(blob: Pick<Blob, "size" | "type">): string | null {
  if (blob.type !== "image/png") return "La firma debe generarse como PNG.";
  if (blob.size < 1) return "La firma está vacía.";
  if (blob.size > 1_000_000) return "La firma supera el límite de 1 MB.";
  return null;
}

export function buildSignatureFormData(workerId: number, signature: Blob): FormData {
  const form = new FormData();
  form.append("workerId", String(workerId));
  form.append("signature", signature, "signature.png");
  return form;
}

export function isConfirmedSignature(result: SsomaSignatureResult, attendanceId: number) {
  return result.attendanceId === attendanceId && result.status === "SIGNED";
}

export async function closeAndVerifyTalk<TPublication, TTalk extends { status: SsomaTalkStatus }>(
  close: () => Promise<TPublication>,
  refresh: () => Promise<TTalk>,
) {
  const publication = await close();
  const talk = await refresh();
  if (!isConfirmedClosedTalk(talk.status)) {
    throw new Error("El servidor no confirmó el cierre de la charla.");
  }
  return { publication, talk };
}

export function documentVersionLabel(status: string): string {
  if (status === "CURRENT") return "Vigente";
  if (status === "HISTORICAL") return "Histórico / reemplazado";
  return "Estado de publicación no confirmado";
}

export function canStartSsomaRevision(talk: SsomaTalk, versions: SsomaDocumentVersionSummary[]): boolean {
  return talk.status === "closed" && versions.some((version) => version.status === "CURRENT");
}

export function canAnnulTalk(status: SsomaTalkStatus): boolean {
  return status === "draft" || status === "inProgress" || status === "open";
}

export function isValidAnnulReason(reason: string): boolean {
  const normalized = reason.trim();
  return normalized.length > 0 && normalized.length <= 1000;
}

export function buildRevisionPayload(
  draft: SsomaRevisionDraft,
  closedAttendanceIds: number[],
): SsomaRevisionDraft {
  const reason = draft.reason.trim();
  if (!reason || reason.length > 2000) throw new Error("El motivo de la revisión debe contener entre 1 y 2000 caracteres.");
  if (new Set(draft.attendanceIdsToVoid).size !== draft.attendanceIdsToVoid.length ||
      draft.attendanceIdsToVoid.some((id) => !closedAttendanceIds.includes(id))) {
    throw new Error("Solo puedes invalidar asistencias cerradas seleccionadas para esta revisión.");
  }
  return { ...draft, reason };
}

export function isConfirmedRevisionPublication(
  published: SsomaDocumentVersionSummary,
  versions: SsomaDocumentVersionSummary[],
): boolean {
  return published.status === "CURRENT" && versions.some(
    (version) => version.ssomaTalkDocumentVersionId === published.ssomaTalkDocumentVersionId && version.status === "CURRENT",
  );
}

export function safeDocumentErrorMessage(error: unknown, action: "document" | "revision" | "publish" | "annul" | "audit"): string {
  const status = typeof error === "object" && error !== null && "statusCode" in error
    ? Number((error as { statusCode: unknown }).statusCode)
    : 0;
  if (status === 403) return "No tienes permiso para realizar esta acción SSOMA.";
  if (status === 404 && action === "document") return "El documento no está disponible o no existe una versión vigente.";
  if (status === 404 && action === "audit") return "No se encontró la charla para cargar su historial.";
  if (status === 409 && action === "revision") return "La charla, la versión vigente o la retención de firmas impide iniciar esta revisión. Actualiza el estado.";
  if (status === 409 && action === "publish") return "La publicación no quedó confirmada o sigue en curso. Revisa el estado y vuelve a cargar las versiones antes de reintentar.";
  if (status === 409 && action === "annul") return "El estado actual, una revisión o una publicación pendiente impide anular esta charla. Actualiza el estado antes de continuar.";
  if (status >= 500) return "El servidor no pudo completar la solicitud SSOMA. El resultado puede requerir verificación.";
  return error instanceof Error ? error.message : "Ocurrió un error en la solicitud SSOMA.";
}

export function sanitizeAuditValue(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  const redacted = value
    .replace(/\bbearer\s+[A-Za-z0-9._~-]+/gi, "[redacted]")
    .replace(/\btoken\s*[:=]\s*[^\s,;]+/gi, "token=[redacted]")
    .replace(/\b[A-Za-z0-9+/]{48,}={0,2}\b/g, "[binary data redacted]")
    .replace(/\btrace\s*[:=].*$/i, "[internal details redacted]");
  return [...redacted].map((character) => {
    const code = character.codePointAt(0) ?? 0;
    return code < 32 || code === 127 ? " " : character;
  }).join("").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

const SAFE_AUDIT_FIELD_LABELS: Record<string, string> = {
  topic: "Tema",
  activityType: "Tipo de actividad",
  otherActivityText: "Detalle de otros",
  trainer: "Facilitador",
  talkDate: "Fecha",
  location: "Lugar",
  targetAudience: "Público objetivo",
  scheduledTime: "Hora",
  durationMinutes: "Duración",
  observations: "Observaciones",
  responsibleName: "Responsable",
  responsiblePosition: "Cargo del responsable",
};

const AUDIT_ACTION_LABELS: Record<string, { action: string; category: string; categoryLabel: string }> = {
  SSOMA_TALK_CREATED: { action: "Se creó la charla", category: "talk", categoryLabel: "Charla" },
  TALK_CREATED: { action: "Se creó la charla", category: "talk", categoryLabel: "Charla" },
  SSOMA_TALK_UPDATED: { action: "Se actualizó la charla", category: "talk", categoryLabel: "Actualización" },
  TALK_UPDATED: { action: "Se actualizó la charla", category: "talk", categoryLabel: "Actualización" },
  SSOMA_TALK_STATUS_CHANGED: { action: "Cambió el estado de la charla", category: "talk", categoryLabel: "Estado" },
  TALK_STATUS_CHANGED: { action: "Cambió el estado de la charla", category: "talk", categoryLabel: "Estado" },
  TALK_STARTED: { action: "Se inició la charla", category: "talk", categoryLabel: "Charla" },
  TALK_OPENED: { action: "Se habilitó la charla", category: "talk", categoryLabel: "Charla" },
  TALK_CLOSED: { action: "Se cerró la charla", category: "talk", categoryLabel: "Cierre" },
  TALK_ANNULLED: { action: "Se anuló la charla", category: "security", categoryLabel: "Anulación" },
  PARTICIPANTS_ADDED: { action: "Se agregaron participantes", category: "participants", categoryLabel: "Participantes" },
  PARTICIPANT_ADDED: { action: "Se agregó un participante", category: "participants", categoryLabel: "Participantes" },
  ATTENDANCE_ADDED: { action: "Se agregó un participante", category: "participants", categoryLabel: "Participantes" },
  PARTICIPANT_REMOVED: { action: "Se retiró un participante", category: "participants", categoryLabel: "Participantes" },
  ATTENDANCE_REMOVED: { action: "Se retiró un participante", category: "participants", categoryLabel: "Participantes" },
  ATTENDANCE_SIGNED: { action: "Se registró una asistencia", category: "participants", categoryLabel: "Asistencia" },
  ATTENDANCE_DECLINED: { action: "Se registró el rechazo de firma", category: "participants", categoryLabel: "Asistencia" },
  SIGNATURE_RECORDED: { action: "Se registró una asistencia", category: "participants", categoryLabel: "Asistencia" },
  ATTENDANCE_INVALIDATED: { action: "Se invalidó una asistencia", category: "security", categoryLabel: "Invalidación" },
  DOCUMENT_REVISION_STARTED: { action: "Se inició una revisión del documento", category: "documents", categoryLabel: "Documento" },
  REVISION_STARTED: { action: "Se inició una revisión del documento", category: "documents", categoryLabel: "Documento" },
  DOCUMENT_REVISION_PUBLISHED: { action: "Se publicó una revisión del documento", category: "documents", categoryLabel: "Documento" },
  REVISION_PUBLISHED: { action: "Se publicó una revisión del documento", category: "documents", categoryLabel: "Documento" },
  DOCUMENT_REVISION_ANNULLED: { action: "Se anuló una revisión del documento", category: "documents", categoryLabel: "Documento" },
  REVISION_ANNULLED: { action: "Se anuló una revisión del documento", category: "documents", categoryLabel: "Documento" },
  DOCUMENT_VERSION_PUBLISHED: { action: "Se publicó una versión del documento", category: "documents", categoryLabel: "Documento" },
};

const AUDIT_STATE_LABELS: Record<string, string> = {
  DRAFT: "Borrador",
  IN_PROGRESS: "En curso",
  INPROGRESS: "En curso",
  OPEN: "Abierta",
  CLOSING: "Cierre en curso",
  CLOSED: "Cerrada",
  VOIDED: "Invalidada",
  ANNULLED: "Anulada",
  PENDING: "Pendiente",
  SIGNING: "Firma en curso",
  SIGNED: "Firmada",
  DECLINED: "Rechazada",
  REMOVED: "Retirada",
};

const AUDIT_SYSTEM_REASONS: Record<string, string> = {
  "Draft talk created.": "Se creó el borrador de la charla.",
  "Draft talk edited.": "Se editó el borrador de la charla.",
  "Participant added to talk.": "Se agregó un participante a la charla.",
  "Talk started.": "Se inició la charla.",
  "Talk opened.": "Se habilitó la charla.",
  "Initial official SSOMA document publication.": "Se publicó la primera versión oficial del documento SSOMA.",
  "Official SSOMA revision published.": "Se publicó una revisión oficial del documento SSOMA.",
  "Official document replaced.": "Se reemplazó el documento oficial.",
};

function auditStateStatus(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return "";
  const status = (value as Record<string, unknown>).status;
  return typeof status === "string" ? status : "";
}

function auditStateLabel(value: unknown, fallback: string): string {
  const status = auditStateStatus(value);
  if (!status) return "";
  return AUDIT_STATE_LABELS[status.toUpperCase()] ?? fallback;
}

function auditCategory(eventType: string) {
  const normalized = eventType.toUpperCase();
  if (/DOCUMENT|REVISION|PUBLICATION/.test(normalized)) return { category: "documents", categoryLabel: "Documento" };
  if (/ATTENDANCE|SIGNATURE|PARTICIPANT/.test(normalized)) return { category: "participants", categoryLabel: "Participantes" };
  if (/ANNUL|INVALIDAT|VOID|PERMISSION|AUTH/.test(normalized)) return { category: "security", categoryLabel: "Seguridad" };
  return { category: "talk", categoryLabel: "Charla" };
}

function auditActionLabel(eventType: string) {
  const normalized = eventType.toUpperCase();
  const known = AUDIT_ACTION_LABELS[normalized];
  if (known) return known;
  const category = auditCategory(normalized);
  const action = category.category === "documents"
    ? "Se registró un cambio de documento"
    : category.category === "participants"
      ? "Se registró un cambio de asistencia"
      : category.category === "security"
        ? "Se registró una acción de control"
        : "Se registró una actualización de la charla";
  return { ...category, action };
}

export function formatAuditTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(date);
}

export function safeAuditChangedFields(changedFields: unknown): string[] {
  if (typeof changedFields !== "object" || changedFields === null || Array.isArray(changedFields)) return [];
  return Object.keys(changedFields as Record<string, unknown>)
    .filter((key) => key in SAFE_AUDIT_FIELD_LABELS)
    .map((key) => SAFE_AUDIT_FIELD_LABELS[key]);
}

export function groupAuditEvents<T extends { eventType: string; formattedTimestamp: string }>(events: T[]) {
  const groups: Array<{ eventType: string; formattedTimestamp: string; events: T[] }> = [];
  const groupByKey = new Map<string, (typeof groups)[number]>();
  for (const event of events) {
    const key = `${event.eventType}\u0000${event.formattedTimestamp}`;
    let group = groupByKey.get(key);
    if (!group) {
      group = { eventType: event.eventType, formattedTimestamp: event.formattedTimestamp, events: [] };
      groupByKey.set(key, group);
      groups.push(group);
    }
    group.events.push(event);
  }
  return groups;
}

export function sanitizeAuditEvent(event: SsomaAuditEvent) {
  const presentation = auditActionLabel(event.eventType);
  return {
    timestamp: sanitizeAuditValue(event.serverAt, 64),
    formattedTimestamp: formatAuditTimestamp(event.serverAt),
    action: presentation.action,
    category: presentation.category,
    categoryLabel: presentation.categoryLabel,
    actor: sanitizeAuditValue(event.actor ? `${event.actor.name} ${event.actor.lastName}` : "Usuario no identificado", 120),
    previousState: auditStateLabel(event.previousState, "Estado anterior registrado"),
    newState: auditStateLabel(event.newState, "Estado actualizado"),
    reason: sanitizeAuditValue(typeof event.reason === "string"
      ? Object.prototype.hasOwnProperty.call(AUDIT_SYSTEM_REASONS, event.reason) ? AUDIT_SYSTEM_REASONS[event.reason] : event.reason
      : event.reason, 500),
    changedFields: safeAuditChangedFields(event.changedFields),
    hasComplexDetails: safeAuditChangedFields(event.changedFields).length > 2 || presentation.category === "documents",
  };
}

export async function fetchAuthorizedBlob(
  url: string,
  headers: HeadersInit,
  fetcher: typeof fetch = fetch,
): Promise<Blob> {
  const response = await fetcher(url, { method: "GET", headers, credentials: "include" });
  if (!response.ok) {
    const error = new Error(response.status === 404 ? "Document not found" : "Document request failed") as Error & { statusCode: number };
    error.statusCode = response.status;
    throw error;
  }
  return response.blob();
}

export function createManagedObjectUrl(blob: Blob, urlApi = URL): { url: string; revoke: () => void } {
  const url = urlApi.createObjectURL(blob);
  let revoked = false;
  return {
    url,
    revoke: () => {
      if (revoked) return;
      revoked = true;
      urlApi.revokeObjectURL(url);
    },
  };
}

export function statusLabel(status: SsomaTalkStatus): string {
  return ({
    draft: "Borrador",
    inProgress: "En preparación",
    open: "Abierta",
    closing: "Cerrando",
    closed: "Cerrada",
    voided: "Anulada",
    annulled: "Anulada",
  })[status];
}
