import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { DeleteButton, EditButton } from "../../common/button";
import { ErrorMessage } from "../../common/error";
import { ListToolbar, SearchInput } from "../../common/list";
import { LoadingSkeletonTable } from "../../common/loading";
import { Table } from "../../common/table";
import Select from "../../components/Select";
import { userApi } from "../../data/apiUrl";
import type { User } from "../../data/types";
import { useDebouncedValue, usePaginatedFetch } from "../../hooks";
import { useApiAction } from "../../hooks/useApiAction";
import { useAccess } from "../../permissions/AccessProvider";

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const isReleasedEmail = (email: string) =>
  email.includes("+inactivo-") && email.endsWith("@disabled.local");

export default function UserTable() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive">(
    "active",
  );
  const debouncedSearch = useDebouncedValue(search);
  const showInactive = statusFilter === "inactive";

  const { can } = useAccess();
  const isAdmin =
    can("users.manage") || can("users.delete") || can("users.assignRole");

  const {
    items: users,
    pagination,
    loading,
    error,
    refetch,
    setPage,
    setPageSize,
  } = usePaginatedFetch<User>(`${userApi}paginated`, {
    params: { search: debouncedSearch, includeInactive: showInactive },
  });

  const { execute: disableUser, loading: disabling } = useApiAction<User>();

  const navigate = useNavigate();

  const handleDisable = async (selectedUser: User) => {
    const confirmed = window.confirm(
      `¿Deseas deshabilitar a ${selectedUser.name} ${selectedUser.lastName}? Sus registros históricos se conservarán y el correo quedará disponible para un nuevo usuario.`,
    );

    if (!confirmed) return;

    await toast.promise(
      disableUser(`${userApi}${selectedUser.userId}`, "DELETE"),
      {
        loading: "Deshabilitando usuario...",
        success: (response) => {
          refetch();
          return response.message || "Usuario deshabilitado exitosamente.";
        },
        error: (err) => err.message || "No se pudo deshabilitar el usuario.",
      },
    );
  };

  const columns = [
    {
      label: "Nombre",
      width: "16rem",
      render: (user: User) => `${user.name} ${user.lastName}`,
    },
    {
      label: "Correo",
      width: "16rem",
      render: (user: User) =>
        showInactive && isReleasedEmail(user.email) ? (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-2xs font-semibold text-gray-600">
            Correo liberado
          </span>
        ) : (
          user.email
        ),
    },
    { key: "userType", label: "Rol", width: "20rem" },
    ...(showInactive
      ? [
          {
            label: "Inactivo desde",
            width: "12rem",
            render: (user: User) => formatDate(user.deletedAt),
          },
        ]
      : []),
    ...(isAdmin && !showInactive
      ? [
          {
            label: "Acciones",
            width: "10rem",
            render: (user: User) => (
              <div className="flex items-center gap-2">
                <EditButton
                  permission={
                    can("users.manage") ? "users.manage" : "users.assignRole"
                  }
                  onClick={() => navigate(`/admin/users/${user.userId}`)}
                />
                <DeleteButton
                  onClick={() => handleDisable(user)}
                  disabled={disabling}
                />
              </div>
            ),
          },
        ]
      : []),
  ] as const;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <ListToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, correo o teléfono"
            ariaLabel="Buscar usuarios"
          />
        }
        filters={
          <label className="flex min-w-44 flex-col gap-1 text-xs font-medium text-gray-700">
            Estado
            <Select<"active" | "inactive">
              name="user-status-filter"
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
              options={[
                { value: "active", label: "Activos" },
                { value: "inactive", label: "Inactivos" },
              ]}
              ariaLabel="Filtrar usuarios por estado"
            />
          </label>
        }
        hasActiveFilters={Boolean(search) || statusFilter !== "active"}
        onClear={() => {
          setSearch("");
          setStatusFilter("active");
          setPage(1);
        }}
      />
      {error ? <ErrorMessage errorMessage={error} /> : null}
      {loading && !pagination ? (
        <LoadingSkeletonTable />
      ) : users.length ? (
        <Table<User>
          data={users}
          columns={columns}
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading}
          getRowKey={(row) => row.userId}
        />
      ) : !error ? (
        <div className="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          {search
            ? "No hay usuarios que coincidan con la búsqueda."
            : showInactive
              ? "No hay usuarios inactivos."
              : "No hay usuarios disponibles."}
        </div>
      ) : null}
      <Toaster position="top-center" />
    </div>
  );
}
