import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Permission from "../../../../common/auth/Permission";
import { AddButton } from "../../../../common/button";
import { ListToolbar, PageHeader, SearchInput } from "../../../../common/list";
import { Panel } from "../../../../common/panel";
import { Select } from "../../../../components";
import { useCurrentUser } from "../../../../hooks";
import ProjectTable from "./components/ProjectTable";
import { PROJECT_TYPE_FILTER_OPTIONS } from "../../projectTypes";

const statusOptions = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
];

export default function Projects() {
  const { user } = useCurrentUser();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const navigate = useNavigate();

  return (
    <Panel>
      <PageHeader
        title="Proyectos"
        action={
          <Permission user={user} permission="projects.manage">
            <AddButton
              label="Añadir proyecto"
              onClick={() => navigate("/admin/projects/new")}
            />
          </Permission>
        }
      />

      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, código, descripción o ubicación"
            ariaLabel="Buscar proyectos"
          />
        }
        filters={
          <>
            <label className="flex flex-col gap-1 text-xs text-gray-700">
              Estado
              <Select
                name="statusFilter"
                value={statusFilter}
                onChange={(value) => {
                  const option = statusOptions.find(
                    (opt) => opt.value === value,
                  );
                  if (option) {
                    setStatusFilter(option.value);
                  }
                }}
                options={statusOptions}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-gray-700">
              Tipo
              <Select
                name="typeFilter"
                value={typeFilter}
                onChange={setTypeFilter}
                options={PROJECT_TYPE_FILTER_OPTIONS}
              />
            </label>
          </>
        }
        hasActiveFilters={
          Boolean(search) || statusFilter !== "all" || typeFilter !== "all"
        }
        clearLabel="Limpiar filtros"
        onClear={() => {
          setSearch("");
          setStatusFilter("all");
          setTypeFilter("all");
        }}
      />

      <ProjectTable
        search={search}
        statusFilter={statusFilter}
        typeFilter={typeFilter}
      />
    </Panel>
  );
}
