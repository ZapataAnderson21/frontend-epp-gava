import { useNavigate } from "react-router-dom";
import {
  useCurrentUser,
  useDebouncedValue,
  usePaginatedFetch,
} from "../../../../../hooks";

import { EditButton, SeeButton } from "../../../../../common/button";
import { ErrorMessage } from "../../../../../common/error";
import { LoadingSkeletonTable } from "../../../../../common/loading";
import { Table } from "../../../../../common/table";

import Permission from "../../../../../common/auth/Permission";
import { projectApi } from "../../../../../data/apiUrl";
import { type Project } from "../../../../../data/types";
import StatusTag from "./StatusTag";
import { getProjectTypeLabel } from "../../../projectTypes";

interface ProjectTableProps {
  search: string;
  statusFilter: string;
  typeFilter: string;
}

export const statusColor = {
  Activo: "#228b22",
  Inactivo: "#c53030",
};

export default function ProjectTable({
  search,
  statusFilter,
  typeFilter,
}: ProjectTableProps) {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const debouncedSearch = useDebouncedValue(search);

  const {
    items: projects,
    pagination,
    loading,
    error,
    setPage,
    setPageSize,
  } = usePaginatedFetch<Project>(`${projectApi}paginated`, {
    params: {
      search: debouncedSearch,
      status: statusFilter !== "all" ? statusFilter : undefined,
      type: typeFilter !== "all" ? typeFilter : undefined,
      order: "desc",
    },
  });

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
        return <StatusTag status={row.status} />;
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
    <Table<Project>
      data={processedProjects}
      columns={columns}
      pagination={pagination}
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      loading={loading}
      getRowKey={(row) => row.projectId}
    />
  );
}
