import RequestTable from "../../../../Requests/RequestTable";
import { options } from "../../../../Requests/Requests";
import { SelectForm } from "../../../../../common/form";
import { useState, useMemo } from "react";
import { AddButton } from "../../../../../common/button";
import { ListToolbar, PageHeader, SearchInput } from "../../../../../common/list";
import { useDebouncedValue } from "../../../../../hooks";
import { useNavigate, useParams } from "react-router-dom";

export default function RequestsProject() {
  const [filter, setFilter] = useState(options[0]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const { id: routeProjectId } = useParams<{ id: string }>();

  const projectId = useMemo(() => {
    if (routeProjectId) {
      const n = Number(routeProjectId);
      if (Number.isFinite(n) && n > 0) return n;
    }
    return undefined;
  }, [routeProjectId]);

  const navigate = useNavigate();
  
  const handleSelect = (option: { value: string; label: string }) => {
    setFilter(option);
  };

  const navigateToNewRequest = () => {
    navigate(`/admin/requests/new${projectId ? `?projectId=${projectId}` : ""}`);
  };

  return (
    <div className="flex flex-col max-w-full w-full gap-6">
      <PageHeader
        title="Requerimientos"
        action={
          <AddButton
            label="Nuevo requerimiento"
            onClick={navigateToNewRequest}
          />
        }
      />
      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por solicitante o descripción"
            ariaLabel="Buscar requerimientos del proyecto"
          />
        }
        filters={
          <div className="w-full min-w-0 sm:w-72">
            <SelectForm
              label="Estado"
              name="filter"
              value={filter.value}
              onChange={(value) => {
                const option = options.find(opt => opt.value === value);
                if (option) {
                  handleSelect(option);
                }
              }}
              options={options}
              directionRow={true}
            />
          </div>
        }
        hasActiveFilters={Boolean(search) || filter.value !== "all"}
        onClear={() => {
          setSearch("");
          setFilter(options[0]);
        }}
      />

      <RequestTable
        filter={filter.value}
        projectId={projectId}
        search={debouncedSearch}
      />
    </div>
  )
}
