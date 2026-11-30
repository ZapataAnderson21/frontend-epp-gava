import { useEffect, useState } from "react";
import { DeleteButton, EditButton, SeeButton } from "../../common/button";
import { ErrorMessage } from "../../common/error";
import { ListToolbar, SearchInput } from "../../common/list";
import { LoadingSkeletonTable } from "../../common/loading";
import type { PaginatedData } from "../../common/table";
import { Table } from "../../common/table";
import Select from "../../components/Select";
import { workerApi } from "../../data/apiUrl";
import { type Worker } from "../../data/types";
import { useDebouncedValue, usePaginatedFetch } from "../../hooks";
import { useAccess } from "../../permissions/AccessProvider";
import { formatDate } from "../../utils";

interface ProjectTableProps {
  reFetch: number;
  onSee: (workerId: number) => void;
  onDelete: (worker: Worker) => void;
  isAdmin: boolean;
}

const workerTypeOptions = [
  { value: "all", label: "Todos" },
  { value: "laborer", label: "Obrero" },
  { value: "technician", label: "Técnico" },
  { value: "engineer", label: "Ingeniero" },
  { value: "administrator", label: "Administrador(a)" },
  { value: "manager", label: "Gerente" },
];

type WorkerPageData = PaginatedData<Worker> & {
  workerTypeCounts: Record<string, number>;
};

export default function WorkerTable({
  reFetch,
  onSee,
  onDelete,
  isAdmin,
}: ProjectTableProps) {
  const { can } = useAccess();
  const [search, setSearch] = useState("");
  const [workerTypeFilter, setWorkerTypeFilter] = useState("all");
  const debouncedSearch = useDebouncedValue(search);
  const {
    data,
    items: workers,
    pagination,
    loading,
    error,
    refetch,
    setPage,
    setPageSize,
  } = usePaginatedFetch<Worker>(`${workerApi}paginated`, {
    params: {
      search: debouncedSearch,
      workerType: workerTypeFilter !== "all" ? workerTypeFilter : undefined,
    },
  });

  useEffect(() => {
    refetch();
  }, [reFetch, refetch]);

  const workerTypeCounts =
    (data as WorkerPageData | null)?.workerTypeCounts ?? {};
  const allWorkerCount = Object.values(workerTypeCounts).reduce(
    (total, count) => total + count,
    0,
  );

  const columns = [
    { key: "fullName", label: "Nombre Completo", width: "18rem" },
    { key: "dni", label: "DNI", width: "9rem" },
    {
      key: "birthDate",
      label: "Fecha de Nacimiento",
      width: "12rem",
      render: (row: Worker) => formatDate(row.birthDate),
    },
    { key: "phone", label: "Teléfono", width: "10rem" },
    { key: "personalEmail", label: "Correo Electrónico", width: "18rem" },
    {
      key: "workerType",
      label: "Tipo",
      width: "11rem",
      render: (row: Worker) => normalizeWorkerTypeLabel(row.workerType),
    },
    ...(isAdmin || can("workers.delete")
      ? [
          {
            label: "Acciones",
            width: "8rem",
            render: (row: Worker) => (
              <div className="flex items-center justify-center gap-2">
                {isAdmin ? (
                  <EditButton onClick={() => onSee(row.workerId)} />
                ) : (
                  <SeeButton onClick={() => onSee(row.workerId)} />
                )}
                <DeleteButton onClick={() => onDelete(row)} />
              </div>
            ),
          },
        ]
      : [
          {
            label: "Acciones",
            width: "8rem",
            render: (row: Worker) => (
              <SeeButton onClick={() => onSee(row.workerId)} />
            ),
          },
        ]),
  ] as const;

  if (loading && !pagination) {
    return <LoadingSkeletonTable />;
  }

  if (error) {
    return <ErrorMessage errorMessage={error} />;
  }

  if (!workers.length && !search && workerTypeFilter === "all") {
    return (
      <div className="text-center text-gray-500">
        No se encontraron trabajadores.
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {workerTypeOptions.map((type) => (
          <button
            key={type.value}
            type="button"
            onClick={() => setWorkerTypeFilter(type.value)}
            className={`rounded-md border p-4 text-left shadow-sm transition ${
              workerTypeFilter === type.value
                ? "border-[#0047a3] bg-blue-50"
                : "border-gray-200 bg-white hover:border-[#0047a3]"
            }`}
          >
            <p className="text-2xs font-bold uppercase text-gray-500">
              {type.label}
            </p>
            <p className="mt-2 text-2xl font-extrabold text-gray-900">
              {type.value === "all"
                ? allWorkerCount
                : (workerTypeCounts[type.value] ?? 0)}
            </p>
          </button>
        ))}
      </div>

      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, DNI, teléfono o correo"
            ariaLabel="Buscar trabajadores"
          />
        }
        filters={
          <label className="flex min-w-48 flex-col gap-1 text-xs font-semibold text-gray-600">
            Tipo
            <Select
              name="workerTypeFilter"
              value={workerTypeFilter}
              onChange={setWorkerTypeFilter}
              className="text-xs font-semibold"
              options={workerTypeOptions}
            />
          </label>
        }
        hasActiveFilters={Boolean(search) || workerTypeFilter !== "all"}
        onClear={() => {
          setSearch("");
          setWorkerTypeFilter("all");
        }}
      />

      {workers.length ? (
        <Table<Worker>
          data={workers}
          columns={columns}
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading}
          getRowKey={(row) => row.workerId}
        />
      ) : (
        <div className="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          No hay trabajadores que coincidan con los filtros.
        </div>
      )}
    </div>
  );
}

function normalizeWorkerTypeLabel(type?: string) {
  const labels: Record<string, string> = {
    laborer: "Obrero",
    technician: "Técnico",
    engineer: "Ingeniero",
    administrator: "Administrador(a)",
    manager: "Gerente",
    Obrero: "Obrero",
    "TÃ©cnico": "Técnico",
    Técnico: "Técnico",
    Ingeniero: "Ingeniero",
    "Administrador(a)": "Administrador(a)",
    Gerente: "Gerente",
  };

  return labels[type ?? ""] ?? type ?? "Tipo no disponible";
}
