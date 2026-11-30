import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AddButton } from "../../common/button";
import SeeButton from "../../common/button/SeeButton";
import { ErrorMessage } from "../../common/error";
import { ListToolbar, PageHeader, SearchInput } from "../../common/list";
import { LoadingSkeletonTable } from "../../common/loading";
import { Table } from "../../common/table";
import Select from "../../components/Select";
import { emergencyApi } from "../../data/apiUrl";
import type { EmergencyType } from "../../data/types";
import { useFetch } from "../../hooks";

const labelStatus: Record<string, string> = {
  pending: "PENDIENTE",
  addressed: "ATENDIDA",
  rejected: "RECHAZADA",
};

const bgStatusColor: Record<string, string> = {
  pending: "#d97706", // amber-500
  addressed: "#228b22", // green
  rejected: "#c53030", // red-600
};

export default function EmergencyTable() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [searchParams] = useSearchParams();
  const { id: routeProjectId } = useParams<{ id: string }>();

  // 2) projectId desde route params (/projects/:id/emergencies) o query params (?projectId=1)
  const projectId = useMemo(() => {
    // Primero intenta desde route params
    if (routeProjectId) {
      const n = Number(routeProjectId);
      if (Number.isFinite(n) && n > 0) return n;
    }
    // Fallback a query params
    const v = searchParams.get("projectId");
    const n = v ? Number(v) : undefined;
    return Number.isFinite(n!) && n! > 0 ? n : undefined;
  }, [routeProjectId, searchParams]);

  // 4) Construir la URL con query params
  const urlFetch = useMemo(() => {
    const params = new URLSearchParams();
    if (projectId) params.set("projectId", String(projectId));
    const qs = params.toString();
    return qs ? `${emergencyApi}?${qs}` : emergencyApi;
  }, [projectId]);

  // (Opcional) debug
  // useEffect(() => console.log("Emergency URL:", urlFetch), [urlFetch]);

  const navigate = useNavigate();

  const {
    data: emergencies,
    loading,
    error,
  } = useFetch<EmergencyType[]>(urlFetch, [urlFetch]);

  const columns = [
    { key: "title", label: "Asunto", width: "12rem" },
    { key: "projectName", label: "Proyecto", width: "12rem" },
    {
      label: "Estado",
      width: "8rem",
      render: (row: EmergencyType) => {
        return (
          <span
            className={`px-2 py-1 rounded-full text-white font-semibold text-xs`}
            style={{
              backgroundColor:
                bgStatusColor[row.status as keyof typeof bgStatusColor] ||
                "#9ca3af",
            }}
          >
            {labelStatus[row.status as keyof typeof labelStatus]}
          </span>
        );
      },
    },
    {
      label: "Acciones",
      width: "8rem",
      render: (row: EmergencyType) => {
        return (
          <SeeButton
            onClick={() =>
              navigate(`/admin/emergencies/${row.emergencyId}`, {
                state: { fromProject: projectId },
              })
            }
          />
        );
      },
    },
  ] as const;

  const navigateToNewProject = () => {
    if (projectId) {
      navigate(`/admin/emergencies/new?projectId=${projectId}`);
    } else {
      navigate(`/admin/emergencies/new`);
    }
  };

  const header = (
    <PageHeader
      title="Emergencias"
      action={
        <AddButton
          label="Nueva emergencia"
          onClick={navigateToNewProject}
        />
      }
    />
  );

  if (loading) {
    return (
      <div className="flex flex-col max-w-full w-full gap-6">
        {header}
        <LoadingSkeletonTable />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col max-w-full w-full gap-6">
        {header}
        <ErrorMessage errorMessage={error} />
      </div>
    );
  }

  if (!emergencies?.length) {
    return (
      <div className="flex flex-col max-w-full w-full gap-6">
        {header}
        <div className="text-gray-500">No hay emergencias disponibles.</div>
      </div>
    );
  }

  const processedEmergencies = emergencies.map((e) => ({
    ...e,
    projectName: e.project?.name ?? "Sin proyecto",
    userName: e.user?.name ?? "Sin responsable",
  }));
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredEmergencies = processedEmergencies.filter((emergency) => {
    const matchesSearch =
      !normalizedSearch ||
      emergency.title.toLocaleLowerCase().includes(normalizedSearch) ||
      emergency.projectName.toLocaleLowerCase().includes(normalizedSearch) ||
      emergency.userName.toLocaleLowerCase().includes(normalizedSearch);
    return (
      matchesSearch &&
      (!statusFilter || emergency.status === statusFilter)
    );
  });

  return (
    <div className="flex flex-col max-w-full w-full gap-6">
      {header}
      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por asunto, proyecto o responsable"
            ariaLabel="Buscar emergencias"
          />
        }
        filters={
          <label className="flex min-w-44 flex-col gap-1 text-xs font-semibold text-gray-600">
            Estado
            <Select
              name="emergencyStatusFilter"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "", label: "Todos los estados" },
                { value: "pending", label: "Pendientes" },
                { value: "addressed", label: "Atendidas" },
                { value: "rejected", label: "Rechazadas" },
              ]}
            />
          </label>
        }
        hasActiveFilters={Boolean(search) || Boolean(statusFilter)}
        onClear={() => {
          setSearch("");
          setStatusFilter("");
        }}
      />
      {filteredEmergencies.length ? (
        <Table<EmergencyType> data={filteredEmergencies} columns={columns} />
      ) : (
        <div className="rounded-md border border-dashed border-gray-300 p-8 text-center text-gray-500">
          No hay emergencias que coincidan con los filtros.
        </div>
      )}
    </div>
  );
}
