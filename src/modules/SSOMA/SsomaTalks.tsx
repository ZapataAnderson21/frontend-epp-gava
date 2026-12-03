import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { ListToolbar, PageHeader, SearchInput } from "../../common/list";
import { StatusBadge, type StatusVariant } from "../../common/status";
import { Pagination, Table, type Column } from "../../common/table";
import { useDebouncedValue } from "../../hooks";
import { useAccess } from "../../permissions/AccessProvider";
import { listSsomaTalks } from "./ssomaApi";
import { ssomaPermissionFlags, TALK_STATUSES, statusLabel } from "./ssomaRules";
import type { SsomaTalk, SsomaTalkList, SsomaTalkStatus } from "./ssomaTypes";

const talkStatusVariants: Record<SsomaTalkStatus, StatusVariant> = {
  draft: "neutral",
  inProgress: "info",
  open: "info",
  closing: "warning",
  closed: "success",
  voided: "danger",
  annulled: "danger",
};

export default function SsomaTalks() {
  const [searchText, setSearchText] = useState("");
  const search = useDebouncedValue(searchText);
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [result, setResult] = useState<SsomaTalkList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const { can } = useAccess();
  const permissions = ssomaPermissionFlags(can);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    listSsomaTalks(
      {
        page,
        pageSize,
        search,
        status: (status || undefined) as SsomaTalkStatus | undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      },
      controller.signal,
    )
      .then(setResult)
      .catch((caught: unknown) => {
        if (!controller.signal.aborted)
          setError(
            caught instanceof Error
              ? caught.message
              : "No se pudieron cargar las charlas.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, pageSize, search, status, dateFrom, dateTo, retry]);

  const columns: readonly Column<SsomaTalk>[] = [
    {
      label: "Tema",
      wrap: true,
      render: (talk) => (
        <div>
          <p className="font-semibold text-slate-900">{talk.topic}</p>
          <p className="text-slate-500">
            {talk.trainer || "Facilitador por definir"}
          </p>
        </div>
      ),
    },
    {
      label: "Proyecto",
      wrap: true,
      render: (talk) => `${talk.project.code} · ${talk.project.name}`,
    },
    {
      label: "Fecha",
      numeric: true,
      render: (talk) =>
        new Date(`${talk.talkDate.slice(0, 10)}T00:00:00`).toLocaleDateString(
          "es-PE",
        ),
    },
    {
      label: "Estado",
      render: (talk) => (
        <StatusBadge
          label={statusLabel(talk.status)}
          variant={talkStatusVariants[talk.status]}
        />
      ),
    },
    {
      label: "Acción",
      align: "right",
      render: (talk) => (
        <Link
          className="font-semibold text-blue-700 underline"
          to={`/admin/ssoma/${talk.ssomaTalkId}`}
        >
          Abrir
        </Link>
      ),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <PageHeader
        title="Charlas SSOMA"
        description="Gestiona charlas de cinco minutos y revisa su avance."
        action={
          permissions.manage ? (
            <Link
              to="/admin/ssoma/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0047a3] px-4 font-semibold text-white hover:bg-[#003577] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047a3]"
            >
              <Plus size={18} aria-hidden="true" /> Nueva charla
            </Link>
          ) : undefined
        }
      />

      <ListToolbar
        ariaLabel="Filtros de charlas"
        search={
          <SearchInput
            value={searchText}
            onChange={(value) => {
              setSearchText(value);
              setPage(1);
            }}
            placeholder="Buscar por tema o facilitador"
            ariaLabel="Buscar charlas SSOMA"
          />
        }
        filters={
          <>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Estado
              <select
                className="h-11 rounded-lg border border-slate-300 bg-white px-3"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">Todos los estados</option>
                {TALK_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {statusLabel(item)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Desde
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => {
                  setDateFrom(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-lg border border-slate-300 px-3"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              Hasta
              <input
                type="date"
                value={dateTo}
                onChange={(event) => {
                  setDateTo(event.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-lg border border-slate-300 px-3"
              />
            </label>
          </>
        }
        hasActiveFilters={
          Boolean(searchText) ||
          Boolean(status) ||
          Boolean(dateFrom) ||
          Boolean(dateTo)
        }
        onClear={() => {
          setSearchText("");
          setStatus("");
          setDateFrom("");
          setDateTo("");
          setPage(1);
        }}
      />

      {loading && (
        <div
          className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          role="status"
        >
          Cargando charlas…
        </div>
      )}
      {!loading && error && (
        <div
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          role="alert"
        >
          <p>{error}</p>
          <button
            type="button"
            className="mt-3 rounded-lg border border-red-400 px-3 py-2 font-semibold"
            onClick={() => setRetry((value) => value + 1)}
          >
            Reintentar
          </button>
        </div>
      )}
      {!loading && !error && result?.items.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">
            No hay charlas para mostrar
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Prueba con otro filtro o crea una nueva charla.
          </p>
        </div>
      )}

      {!loading && !error && result && result.items.length > 0 && (
        <>
          <div className="grid gap-3 md:hidden">
            {result.items.map((talk) => (
              <article
                key={talk.ssomaTalkId}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold text-slate-900">{talk.topic}</h2>
                  <StatusBadge
                    label={statusLabel(talk.status)}
                    variant={talkStatusVariants[talk.status]}
                  />
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {talk.project.code} · {talk.project.name}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {new Date(
                    `${talk.talkDate.slice(0, 10)}T00:00:00`,
                  ).toLocaleDateString("es-PE")}{" "}
                  · {talk.trainer || "Facilitador por definir"}
                </p>
                <Link
                  className="mt-4 inline-flex min-h-10 items-center font-semibold text-blue-700 underline"
                  to={`/admin/ssoma/${talk.ssomaTalkId}`}
                >
                  Ver charla
                </Link>
              </article>
            ))}
          </div>
          <div className="hidden md:block">
            <Table
              data={result.items}
              columns={columns}
              paginationMode="server"
              pagination={result.pagination}
              onPageChange={setPage}
              onPageSizeChange={(nextPageSize) => {
                setPageSize(nextPageSize);
                setPage(1);
              }}
              getRowKey={(talk) => talk.ssomaTalkId}
            />
          </div>
          <div className="md:hidden">
            <Pagination
              currentPage={result.pagination.currentPage}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.totalItems}
              pageSize={result.pagination.pageSize}
              onPageChange={setPage}
              onPageSizeChange={(nextPageSize) => {
                setPageSize(nextPageSize);
                setPage(1);
              }}
            />
          </div>{" "}
        </>
      )}
    </main>
  );
}
