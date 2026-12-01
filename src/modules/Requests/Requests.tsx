import { useState } from "react";
import { ListToolbar, PageHeader, SearchInput } from "../../common/list";
import { Panel } from "../../common/panel";
import { Select } from "../../components";
import RequestTable from "./RequestTable";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ReturnButton } from "../../common/button";
import AddButton from "../../common/button/AddButton";
import { useDebouncedValue } from "../../hooks";

export const options = [
  { value: "all", label: "Todas" },
  { value: "inProgress", label: "En Progreso" },
  { value: "reviewed", label: "Revisadas" },
  { value: "approved", label: "Aprobadas" },
  { value: "rejected", label: "Rechazadas" },
  { value: "addressed", label: "Atendidas" },
  { value: "completed", label: "Completadas" },
];

export default function Requests() {
  const [filter, setFilter] = useState(options[0]);
  const [requestKind, setRequestKind] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);

  const handleSelect = (option: { value: string; label: string }) => {
    setFilter(option);
  };

  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("projectId");

  const navigate = useNavigate();

  const navigateToProject = () => {
    if (projectId) {
      navigate(`/admin/projects/${projectId}`);
    }
  };

  const navigateToNewRequest = () => {
    navigate(
      `/admin/requests/new${projectId ? `?projectId=${projectId}` : ""}`,
    );
  };

  return (
    <Panel>
      <PageHeader
        title="Requerimientos"
        action={
          <div className="flex items-center gap-2">
            {projectId ? <ReturnButton onClick={navigateToProject} /> : null}
            <AddButton
              label="Nuevo requerimiento"
              onClick={navigateToNewRequest}
            />
          </div>
        }
      />
      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por proyecto, solicitante o descripción"
            ariaLabel="Buscar requerimientos"
          />
        }
        filters={
          <>
            <label className="flex flex-col gap-1 text-xs text-gray-700">
              Estado
              <Select
                name="filter"
                value={filter.value}
                onChange={(value) => {
                  const option = options.find((opt) => opt.value === value);
                  if (option) {
                    handleSelect(option);
                  }
                }}
                options={options}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-gray-700">
              Tipo
              <Select
                name="requestKind"
                value={requestKind}
                onChange={setRequestKind}
                options={[
                  { value: "", label: "Todos" },
                  { value: "projectStart", label: "Inicio de Obra" },
                  { value: "duringExecution", label: "Durante la Ejecución" },
                ]}
              />
            </label>
          </>
        }
        hasActiveFilters={
          Boolean(search) || filter.value !== "all" || Boolean(requestKind)
        }
        onClear={() => {
          setSearch("");
          setFilter(options[0]);
          setRequestKind("");
        }}
      />

      <RequestTable
        filter={filter.value}
        projectId={projectId ? Number(projectId) : undefined}
        requestKind={requestKind}
        search={debouncedSearch}
      />
    </Panel>
  );
}
