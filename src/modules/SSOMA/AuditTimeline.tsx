import { useEffect, useState } from "react";
import { CircleHelp, FileText, Pencil, ShieldAlert, UserRoundPlus } from "lucide-react";
import { useAccess } from "../../permissions/AccessProvider";
import { listSsomaAudit } from "./ssomaApi";
import { groupAuditEvents, safeDocumentErrorMessage, sanitizeAuditEvent, ssomaPermissionFlags } from "./ssomaRules";
import type { SsomaAuditList } from "./ssomaTypes";

export default function AuditTimeline({ talkId }: { talkId: number }) {
  const { can } = useAccess();
  const authorized = ssomaPermissionFlags(can).audit;
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<SsomaAuditList | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const groups = groupAuditEvents((result?.items ?? []).map((event) => {
    const item = sanitizeAuditEvent(event);
    return { event, item, eventType: event["eventType"], formattedTimestamp: item.formattedTimestamp };
  }));

  useEffect(() => {
    if (!authorized) return;
    let active = true;
    setLoading(true);
    listSsomaAudit(talkId, page).then((data) => {
      if (active) { setResult(data); setError(""); }
    }).catch((caught: unknown) => {
      if (active) setError(safeDocumentErrorMessage(caught, "audit"));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authorized, page, talkId]);

  if (!authorized) return null;
  return <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
    <h2 className="text-lg font-bold text-slate-900">Historial de auditoría</h2>
    <p className="mt-1 text-sm text-slate-600">Eventos registrados por el servidor. No se muestran datos de firma ni contenido técnico interno.</p>
    {loading && <p className="mt-3 text-sm text-slate-500" role="status">Cargando historial…</p>}
    {error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
    {result?.items.length === 0 && !loading && <p className="mt-3 text-sm text-slate-600">No hay eventos de auditoría.</p>}
    <ol aria-label="Cronología de auditoría, del evento más reciente al más antiguo" className="relative mt-5 space-y-4 border-l-2 border-slate-200 pl-5 sm:pl-7">
      {groups.map((group, index) => {
        const { item } = group.events[0];
        const eventCount = group.events.length;
        const Icon = item.category === "documents"
          ? FileText
          : item.category === "participants"
            ? UserRoundPlus
            : item.category === "security"
              ? ShieldAlert
              : item.action.includes("actualizó")
                ? Pencil
                : CircleHelp;
        const isNewest = index === 0 && page === 1;
        const eventDetails = (eventItem: typeof item) => <>
          <p className="mt-2 text-sm text-slate-700"><span className="font-semibold">Responsable:</span> {eventItem.actor}</p>
          {(eventItem.previousState || eventItem.newState) && <p className="mt-1 text-sm text-slate-700"><span className="font-semibold">Estado:</span> {eventItem.previousState || "Sin estado previo"} → {eventItem.newState || "Sin estado nuevo"}</p>}
          {eventItem.reason && <p className="mt-1 text-sm text-slate-700"><span className="font-semibold">Motivo:</span> {eventItem.reason}</p>}
          {eventItem.changedFields.length > 2 ? <details className="mt-2 text-sm text-slate-700">
            <summary className="w-fit cursor-pointer font-semibold underline">Ver campos modificados ({eventItem.changedFields.length})</summary>
            <ul className="mt-2 list-inside list-disc space-y-1">{eventItem.changedFields.map((field) => <li key={field}>{field}</li>)}</ul>
          </details> : eventItem.changedFields.length > 0 && <p className="mt-2 text-sm text-slate-700"><span className="font-semibold">Campos:</span> {eventItem.changedFields.join(" · ")}</p>}
        </>;
        return <li key={group.events[0].event.ssomaTalkAuditEventId} className={`relative rounded-lg border p-3 sm:p-4 ${isNewest ? "border-blue-300 bg-blue-50/50 shadow-sm" : "border-slate-200 bg-white"}`}>
          <span aria-hidden="true" className={`absolute -left-[2.05rem] top-3 flex size-8 items-center justify-center rounded-full border-2 border-white ${isNewest ? "bg-blue-700 text-white" : "bg-slate-600 text-white"}`}>
            <Icon className="size-4" />
          </span>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">{item.categoryLabel} · {isNewest ? "Más reciente" : "Evento"}</p>
              {eventCount > 1 ? <details className="mt-1">
                <summary className="w-fit cursor-pointer rounded-sm text-sm font-semibold text-slate-950 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  {item.action} ({eventCount} eventos)
                </summary>
                <div className="mt-2 space-y-3">{group.events.map(({ item: eventItem, event }) => <section key={event.ssomaTalkAuditEventId} className="border-t border-slate-200 pt-2">
                  <strong className="block text-sm text-slate-950">{eventItem.action}</strong>
                  {eventDetails(eventItem)}
                </section>)}</div>
              </details> : <strong className="mt-1 block text-sm text-slate-950">{item.action}</strong>}
            </div>
            <time className="text-xs text-slate-600" dateTime={item.timestamp}>{item.formattedTimestamp}</time>
          </div>
          {eventCount === 1 && eventDetails(item)}
        </li>;
      })}
    </ol>
    {result && result.pagination.totalPages > 1 && <div className="mt-4 flex items-center justify-between">
      <button type="button" disabled={!result.pagination.hasPreviousPage || loading} onClick={() => setPage((value) => value - 1)} className="min-h-10 rounded-lg border px-3 disabled:opacity-50">Anterior</button>
      <span className="text-sm text-slate-600">Página {result.pagination.currentPage} de {result.pagination.totalPages}</span>
      <button type="button" disabled={!result.pagination.hasNextPage || loading} onClick={() => setPage((value) => value + 1)} className="min-h-10 rounded-lg border px-3 disabled:opacity-50">Siguiente</button>
    </div>}
  </section>;
}
