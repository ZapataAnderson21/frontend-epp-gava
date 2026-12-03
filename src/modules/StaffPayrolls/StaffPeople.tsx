import { useState } from "react";
import { Pencil, Settings } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { ListToolbar, PageHeader, SearchInput } from "../../common/list";
import { Table, type Column } from "../../common/table";
import Panel from "../../common/panel/Panel";
import { StatusBadge } from "../../common/status";
import ActionButton from "../../components/ActionButton";
import { staffPayrollApi } from "../../data/apiUrl";
import type { StaffPayrollPerson } from "../../data/types";
import {
  useApiAction,
  useDebouncedValue,
  usePaginatedFetch,
} from "../../hooks";
import { useAccess } from "../../permissions/AccessProvider";
import StaffPayrollAccess from "./StaffPayrollAccess";
import { formatPen, STAFF_TYPE_LABELS } from "./staffPayrollConfig";

export default function StaffPeople() {
  const { can } = useAccess();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<StaffPayrollPerson | null>(null);
  const [remuneration, setRemuneration] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const { items, pagination, loading, error, setPage, setPageSize, refetch } =
    usePaginatedFetch<StaffPayrollPerson>(staffPayrollApi + "people", {
      params: { search: debouncedSearch },
    });
  const { execute, loading: saving } = useApiAction<unknown>();

  const openProfile = (person: StaffPayrollPerson) => {
    setEditing(person);
    setRemuneration(person.monthlyBaseRemuneration ?? "");
  };

  const saveProfile = async () => {
    if (!editing) return;
    const value = Number(remuneration);
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Ingresa una remuneración mensual válida mayor que cero.");
      return;
    }
    await toast.promise(
      execute(
        staffPayrollApi + "people/" + editing.workerId + "/profile",
        "PUT",
        { monthlyBaseRemuneration: value },
      ),
      {
        loading: "Guardando remuneración...",
        success: () => {
          setEditing(null);
          refetch();
          return "Remuneración actualizada.";
        },
        error: (caught) =>
          caught instanceof Error
            ? caught.message
            : "No se pudo guardar la remuneración.",
      },
    );
  };

  const columns: readonly Column<StaffPayrollPerson>[] = [
    {
      key: "fullName",
      label: "Trabajador",
      cellClassName: "font-semibold text-slate-800",
    },
    { key: "dni", label: "DNI", numeric: true },
    {
      key: "workerType",
      label: "Tipo",
      render: (person) => STAFF_TYPE_LABELS[person.workerType],
    },
    {
      label: "Remuneración mensual",
      align: "right",
      numeric: true,
      cellClassName: "font-semibold",
      render: (person) =>
        person.remunerationConfigured
          ? formatPen(person.monthlyBaseRemuneration)
          : "—",
    },
    {
      label: "Estado",
      render: (person) => (
        <StatusBadge
          label={
            person.remunerationConfigured
              ? "Configurada"
              : "Remuneración pendiente de configurar"
          }
          variant={person.remunerationConfigured ? "success" : "warning"}
        />
      ),
    },
    {
      label: "Acción",
      align: "right",
      render: (person) =>
        can("staffPayroll.manage") ? (
          <ActionButton
            icon={person.remunerationConfigured ? <Pencil /> : <Settings />}
            label={
              person.remunerationConfigured
                ? "Editar remuneración"
                : "Configurar remuneración"
            }
            variant="ghost"
            onClick={() => openProfile(person)}
          />
        ) : null,
    },
  ];

  return (
    <StaffPayrollAccess>
      <Panel>
        <main className="flex w-full flex-col gap-6">
          <PageHeader
            title="Personal STAFF"
            description="Ingenieros, administradores y gerentes activos del padrón de trabajadores."
            action={
              <a
                href="/admin/workers"
                className="inline-flex h-10 items-center rounded-md border border-[#0047a3] px-4 text-sm font-bold text-[#0047a3] hover:bg-blue-50"
              >
                Ir al padrón de trabajadores
              </a>
            }
          />

          <ListToolbar
            search={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Buscar por nombre o DNI"
                ariaLabel="Buscar personal STAFF"
              />
            }
            hasActiveFilters={Boolean(search)}
            onClear={() => setSearch("")}
          />

          <Table
            data={items}
            columns={columns}
            paginationMode="server"
            pagination={pagination}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            loading={loading}
            error={error}
            emptyMessage="No hay personal STAFF que coincida con la búsqueda."
            getRowKey={(person) => person.workerId}
          />

          {editing && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="staff-profile-title"
            >
              <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <h2
                  id="staff-profile-title"
                  className="text-lg font-extrabold text-[#0f2545]"
                >
                  Remuneración mensual
                </h2>
                <p className="mt-1 text-sm text-gray-500">{editing.fullName}</p>
                <label className="mt-5 block text-sm font-bold text-gray-700">
                  Remuneración base (PEN)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={remuneration}
                    onChange={(event) => setRemuneration(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#0047a3]"
                    autoFocus
                  />
                </label>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="rounded-lg border border-gray-300 px-4 py-2 font-bold text-gray-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveProfile()}
                    disabled={saving}
                    className="rounded-lg bg-[#0047a3] px-4 py-2 font-bold text-white disabled:opacity-50"
                  >
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </div>
            </div>
          )}
          <Toaster position="top-center" />
        </main>
      </Panel>
    </StaffPayrollAccess>
  );
}
