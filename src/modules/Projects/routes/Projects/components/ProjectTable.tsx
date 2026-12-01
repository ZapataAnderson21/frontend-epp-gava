import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import {
  useApiAction,
  useCurrentUser,
  useDebouncedValue,
  usePaginatedFetch,
} from "../../../../../hooks";

import { EditButton, SeeButton } from "../../../../../common/button";
import { ErrorMessage } from "../../../../../common/error";
import { LoadingSkeletonTable } from "../../../../../common/loading";
import { EditableStatusBadge } from "../../../../../common/status";
import { Table } from "../../../../../common/table";

import Permission from "../../../../../common/auth/Permission";
import { projectApi } from "../../../../../data/apiUrl";
import { type Project } from "../../../../../data/types";
import { useAccess } from "../../../../../permissions/AccessProvider";
import {
  getProjectStatusMetadata,
  getProjectStatusOptions,
  type ProjectStatusValue,
} from "../../../projectStatusConfig";
import { getProjectTypeLabel } from "../../../projectTypes";

interface ProjectTableProps {
  search: string;
  statusFilter: string;
  typeFilter: string;
}

export default function ProjectTable({
  search,
  statusFilter,
  typeFilter,
}: ProjectTableProps) {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { can } = useAccess();
  const { execute: updateProjectStatus, loading: savingStatus } =
    useApiAction<Project>();
  const debouncedSearch = useDebouncedValue(search);

  const {
    items: projects,
    pagination,
    loading,
    error,
    setPage,
    setPageSize,
    refetch,
  } = usePaginatedFetch<Project>(`${projectApi}paginated`, {
    params: {
      search: debouncedSearch,
      status: statusFilter !== "all" ? statusFilter : undefined,
      type: typeFilter !== "all" ? typeFilter : undefined,
      order: "desc",
    },
  });

  const handleStatusChange = async (
    projectId: number,
    status: ProjectStatusValue,
  ) => {
    await toast.promise(
      updateProjectStatus(`${projectApi}${projectId}/status`, "PATCH", {
        status,
      }).then((result) => {
        refetch();
        return result;
      }),
      {
        loading: "Actualizando estado del proyecto...",
        success: (result) =>
          result.message || "Estado del proyecto actualizado correctamente.",
        error: (error) =>
          error instanceof Error
            ? error.message
            : "No se pudo actualizar el estado del proyecto.",
      },
    );
  };

  const columns = [
    { key: "name", label: "Nombre", width: "12rem" },
    { key: "code", label: "Código", width: "12rem" },
    {
      label: "Tipo",
      width: "8rem",
      render: (row: Project) => getProjectTypeLabel(row.type),
    },
    {
      label: "Estado",
      width: "8rem",
      render: (row: Project) => {
        const metadata = getProjectStatusMetadata(row.status);
        const options = getProjectStatusOptions(row.status);
        const canManageStatus = can("projects.manage");

        return (
          <EditableStatusBadge
            label={metadata.label}
            variant={metadata.variant}
            options={options}
            disabled={!canManageStatus || options.length === 0}
            disabledReason={
              !canManageStatus
                ? "No tienes permiso para cambiar el estado del proyecto."
                : options.length === 0
                  ? "Este estado no se modifica desde el listado."
                  : undefined
            }
            loading={savingStatus}
            ariaLabel={`Cambiar estado del proyecto ${row.name}`}
            confirmChange={(option) =>
              option.value !== "inactive" ||
              window.confirm(
                `¿Deseas inactivar el proyecto “${row.name}”? Se validará que no tenga elementos pendientes de retorno.`,
              )
            }
            onChange={(option) =>
              handleStatusChange(row.projectId, option.value)
            }
          />
        );
      },
    },
    {
      label: "Acciones",
      width: "8rem",
      render: (row: Project) => (
        <div className="flex gap-2">
          <SeeButton
            onClick={() => navigate(`/admin/projects/${row.projectId}`)}
          />
          <Permission user={user} permission="projects.manage">
            <EditButton
              onClick={() => navigate(`/admin/projects/edit/${row.projectId}`)}
            />
          </Permission>
        </div>
      ),
    },
  ] as const;

  if (loading && !pagination) {
    return <LoadingSkeletonTable />;
  }

  if (error) {
    return <ErrorMessage errorMessage={error} />;
  }

  if (!projects.length) {
    return (
      <div className="text-center text-gray-500">
        No hay proyectos disponibles.
      </div>
    );
  }

  const processedProjects = projects?.map((project) => ({
    ...project,
    createdAt: new Date(project.createdAt).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }),
  }));

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <Table<Project>
        data={processedProjects}
        columns={columns}
        pagination={pagination}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        loading={loading}
        getRowKey={(row) => row.projectId}
      />
    </>
  );
}
