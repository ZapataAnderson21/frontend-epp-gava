import { forwardRef, useImperativeHandle, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  DeleteButton,
  EditButton,
  SeeButton,
} from "../../../../../../common/button";
import { ErrorMessage } from "../../../../../../common/error";
import { ListToolbar, SearchInput } from "../../../../../../common/list";
import {
  ProjectTableSkeleton,
  TextSkeleton,
} from "../../../../../../common/loading";
import { Table } from "../../../../../../common/table";
import { EditableStatusBadge } from "../../../../../../common/status";
import { DeleteConfirmDialog, Select } from "../../../../../../components";
import { purchaseOrderApi } from "../../../../../../data/apiUrl";
import type {
  Currency,
  PurchaseOrder,
  PurchaseOrderDashboardStatus,
} from "../../../../../../data/types";
import {
  useApiAction,
  useDebouncedValue,
  useFetch,
  usePaginatedFetch,
} from "../../../../../../hooks";
import { useAccess } from "../../../../../../permissions/AccessProvider";
import {
  getPurchaseOrderStatusMetadata,
  getPurchaseOrderStatusOptions,
} from "../../../../../Purchases/purchaseOrderStatusConfig";

const CURRENCIES: Currency[] = ["PEN", "USD", "EUR"];
const PURCHASE_ORDER_TYPES = [
  { value: "", label: "Todos" },
  { value: "materials", label: "Materiales" },
  { value: "services", label: "Servicios" },
] as const;
const CURRENCY_OPTIONS = [
  { value: "", label: "Todas" },
  { value: "PEN", label: "Soles (PEN)" },
  { value: "USD", label: "Dólares (USD)" },
  { value: "EUR", label: "Euros (EUR)" },
] as const;
const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "pending", label: "Pendiente" },
  { value: "authorized", label: "Autorizada" },
  { value: "delivered", label: "Entregada" },
  { value: "cancelled", label: "Cancelada" },
] as const;

type PurchaseOrderTypeFilter = "" | "materials" | "services";
type CurrencyFilter = "" | Currency;
type StatusFilter = "" | PurchaseOrderDashboardStatus;
type TotalsByCurrency = Record<Currency, number>;
type PurchaseOrderRow = PurchaseOrder & { supplierName: string };

const emptyTotals = (): TotalsByCurrency => ({ PEN: 0, USD: 0, EUR: 0 });

const isCurrency = (value?: string): value is Currency =>
  CURRENCIES.includes(value as Currency);

const formatMoney = (amount: number, currency: Currency) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  })
    .formatToParts(amount)
    .map((part) => (part.type === "group" ? " " : part.value))
    .join("");

function FinancialTotalCard({
  title,
  totals,
  tone,
  loading,
}: {
  title: string;
  totals: TotalsByCurrency;
  tone: "income" | "expense" | "utility";
  loading?: boolean;
}) {
  const { can } = useAccess();
  if (!can("finance.view")) return null;
  const toneClasses = {
    income: "border-emerald-100 bg-emerald-50/60 text-emerald-800",
    expense: "border-red-100 bg-red-50/60 text-red-800",
    utility: "border-blue-100 bg-blue-50/60 text-blue-800",
  }[tone];

  return (
    <article className={`rounded-xl border p-4 ${toneClasses}`}>
      <p className="mb-3 text-sm font-bold">{title}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {CURRENCIES.map((currency) => (
          <div key={currency} className="rounded-lg bg-white/80 px-3 py-2">
            <span className="block text-2xs font-semibold opacity-70">
              {currency}
            </span>
            <strong className="block text-sm">
              {loading ? (
                <TextSkeleton className="mt-1 h-4 w-24" />
              ) : (
                formatMoney(totals[currency], currency)
              )}
            </strong>
          </div>
        ))}
      </div>
    </article>
  );
}

interface PurchaseOrderTableProps {
  projectId: number;
}

export interface PurchaseOrderTableHandle {
  exportPdf: () => Promise<void>;
}

const PurchaseOrderTable = forwardRef<
  PurchaseOrderTableHandle,
  PurchaseOrderTableProps
>(function PurchaseOrderTable({ projectId }, ref) {
  const { can } = useAccess();
  const { execute, loading: updatingStatus } = useApiAction<unknown>();
  const [supplierFilter, setSupplierFilter] = useState<number>(0);
  const [typeFilter, setTypeFilter] = useState<PurchaseOrderTypeFilter>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyFilter>("");
  const [codeQuery, setCodeQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebouncedValue(codeQuery, 350);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch.trim() || undefined,
      supplierId: supplierFilter || undefined,
      purchaseOrderType: typeFilter || undefined,
      status: statusFilter || undefined,
      currency: currencyFilter || undefined,
      order: "desc",
    }),
    [currencyFilter, debouncedSearch, statusFilter, supplierFilter, typeFilter],
  );

  const {
    items: purchaseOrders,
    pagination,
    loading,
    error,
    refetch,
    setPage,
    setPageSize,
  } = usePaginatedFetch<PurchaseOrder>(
    `${purchaseOrderApi}project/${projectId}/paginated`,
    { params: queryParams, enabled: projectId > 0 },
  );
  const {
    data: allPurchaseOrders,
    loading: totalsLoading,
    refetch: refetchTotals,
  } = useFetch<PurchaseOrder[]>(`${purchaseOrderApi}project/${projectId}`, [
    projectId,
  ]);

  const processedPurchaseOrders = useMemo<PurchaseOrderRow[]>(
    () =>
      (purchaseOrders ?? []).map((purchaseOrder) => ({
        ...purchaseOrder,
        supplierName: purchaseOrder.supplier?.name ?? "N/A",
      })),
    [purchaseOrders],
  );

  const processedAllPurchaseOrders = useMemo<PurchaseOrderRow[]>(
    () =>
      (allPurchaseOrders ?? purchaseOrders).map((purchaseOrder) => ({
        ...purchaseOrder,
        supplierName: purchaseOrder.supplier?.name ?? "N/A",
      })),
    [allPurchaseOrders, purchaseOrders],
  );

  const supplierOptions = useMemo(() => {
    const seen = new Map<number, string>();
    processedAllPurchaseOrders.forEach((purchaseOrder) => {
      if (purchaseOrder.supplierId && purchaseOrder.supplier?.name) {
        seen.set(purchaseOrder.supplierId, purchaseOrder.supplier.name);
      }
    });
    return [
      { value: 0, label: "Todos" },
      ...Array.from(seen.entries())
        .sort((first, second) => first[1].localeCompare(second[1], "es"))
        .map(([value, label]) => ({ value, label })),
    ];
  }, [processedAllPurchaseOrders]);

  const filteredAllPurchaseOrders = useMemo(() => {
    const query = debouncedSearch.trim().toLocaleLowerCase();
    return processedAllPurchaseOrders.filter((purchaseOrder) => {
      const currency = purchaseOrder.supplier?.currency;
      return (
        (supplierFilter === 0 || purchaseOrder.supplierId === supplierFilter) &&
        (!typeFilter || purchaseOrder.purchaseOrderType === typeFilter) &&
        (!statusFilter || purchaseOrder.statusCode === statusFilter) &&
        (!currencyFilter || currency === currencyFilter) &&
        (!query ||
          purchaseOrder.code.toLocaleLowerCase().includes(query) ||
          purchaseOrder.supplierName.toLocaleLowerCase().includes(query))
      );
    });
  }, [
    processedAllPurchaseOrders,
    supplierFilter,
    typeFilter,
    statusFilter,
    currencyFilter,
    debouncedSearch,
  ]);

  const filteredTotals = useMemo(() => {
    const income = emptyTotals();
    const expense = emptyTotals();
    const utility = emptyTotals();
    let activeOrders = 0;

    filteredAllPurchaseOrders.forEach((purchaseOrder) => {
      if (
        purchaseOrder.statusCode === "cancelled" ||
        purchaseOrder.status === "Cancelada"
      )
        return;
      const currency = purchaseOrder.supplier?.currency;
      if (!isCurrency(currency)) return;

      const purchaseAmount = Number(purchaseOrder.purchaseAmount ?? 0);
      const saleAmount = Number(purchaseOrder.saleAmount ?? 0);
      activeOrders += 1;
      income[currency] += saleAmount;
      expense[currency] += purchaseAmount;
      utility[currency] += saleAmount - purchaseAmount;
    });

    return { income, expense, utility, activeOrders };
  }, [filteredAllPurchaseOrders]);

  const navigate = useNavigate();

  const handleEdit = (purchaseOrderId: number) => {
    navigate(
      `/admin/projects/${projectId}/purchase-orders/edit/${purchaseOrderId}`,
    );
  };

  const handleSee = (purchaseOrderId: number) => {
    navigate(`/admin/projects/${projectId}/purchase-orders/${purchaseOrderId}`);
  };

  const handleStatusChange = async (
    purchaseOrderId: number,
    newStatus: PurchaseOrderDashboardStatus,
  ) => {
    try {
      await execute(`${purchaseOrderApi}${purchaseOrderId}`, "PATCH", {
        status: newStatus,
      });
      refetch();
      refetchTotals();
      toast.success("Estado actualizado con éxito");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Error al actualizar el estado",
      );
    }
  };

  const confirmStatusChange = (newStatus: PurchaseOrderDashboardStatus) => {
    if (newStatus === "pending") {
      return window.confirm(
        "¿Deseas reabrir esta orden de compra? Volverá a pendiente y podrá modificarse antes de autorizarla nuevamente.",
      );
    }
    if (newStatus === "cancelled") {
      return window.confirm(
        "¿Deseas cancelar esta orden de compra? Esta acción cerrará su flujo.",
      );
    }
    if (newStatus === "delivered") {
      return window.confirm(
        "¿Confirmas que la orden de compra fue entregada? Este estado es final.",
      );
    }
    return true;
  };

  const handleDelete = (purchaseOrderId: number) => {
    setPendingDeleteId(purchaseOrderId);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteId) return;

    setDeleting(true);
    try {
      await execute(`${purchaseOrderApi}${pendingDeleteId}`, "DELETE");
      refetch();
      refetchTotals();
      toast.success("Orden de compra eliminada con éxito");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Error al eliminar la orden de compra",
      );
    } finally {
      setDeleting(false);
      setPendingDeleteId(null);
    }
  };

  const handleExportPdf = async () => {
    const params = new URLSearchParams();
    const search = codeQuery.trim();
    if (search) params.set("search", search);
    if (supplierFilter) params.set("supplierId", String(supplierFilter));
    if (typeFilter) params.set("purchaseOrderType", typeFilter);
    if (statusFilter) params.set("status", statusFilter);
    if (currencyFilter) params.set("currency", currencyFilter);

    try {
      const query = params.toString();
      const response = await fetch(
        `${purchaseOrderApi}project/${projectId}/summary/pdf${query ? `?${query}` : ""}`,
        { credentials: "include" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(payload?.message || "No se pudo generar el resumen.");
      }

      const disposition = response.headers.get("Content-Disposition") ?? "";
      const fileName =
        disposition.match(/filename="?([^";]+)"?/i)?.[1] ??
        `resumen-ordenes-proyecto-${projectId}.pdf`;
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      toast.success("Resumen PDF generado correctamente");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo exportar el PDF.",
      );
    }
  };

  useImperativeHandle(ref, () => ({ exportPdf: handleExportPdf }));

  const clearFilters = () => {
    setCodeQuery("");
    setSupplierFilter(0);
    setTypeFilter("");
    setStatusFilter("");
    setCurrencyFilter("");
  };

  const initialLoading = loading && !pagination;
  if (error && !pagination) return <ErrorMessage errorMessage={error} />;

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <ListToolbar
        search={
          <SearchInput
            value={codeQuery}
            onChange={setCodeQuery}
            placeholder="Buscar por código o proveedor"
            ariaLabel="Buscar órdenes de compra del proyecto"
          />
        }
        filters={
          <>
            <div className="flex min-w-0 flex-col gap-1">
              <label className="text-xs text-gray-700">Proveedor</label>
              <Select
                name="supplier-filter"
                value={supplierFilter}
                onChange={(value) => setSupplierFilter(Number(value))}
                options={supplierOptions}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label className="text-xs text-gray-700">Tipo</label>
              <Select<PurchaseOrderTypeFilter>
                name="purchase-order-type-filter"
                value={typeFilter}
                onChange={setTypeFilter}
                options={PURCHASE_ORDER_TYPES}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label className="text-xs text-gray-700">Estado</label>
              <Select<StatusFilter>
                name="purchase-order-status-filter"
                value={statusFilter}
                onChange={setStatusFilter}
                options={STATUS_FILTER_OPTIONS}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label className="text-xs text-gray-700">Moneda</label>
              <Select<CurrencyFilter>
                name="purchase-order-currency-filter"
                value={currencyFilter}
                onChange={setCurrencyFilter}
                options={CURRENCY_OPTIONS}
              />
            </div>
          </>
        }
        hasActiveFilters={
          Boolean(codeQuery) ||
          supplierFilter !== 0 ||
          Boolean(typeFilter) ||
          Boolean(statusFilter) ||
          Boolean(currencyFilter)
        }
        onClear={clearFilters}
      />

      {loading && pagination && (
        <p className="mb-3 text-xs font-medium text-gray-500" role="status">
          Actualizando resultados…
        </p>
      )}

      <section className="mb-4" aria-live="polite">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-gray-700">
            Resumen de las órdenes visibles
          </p>
          <p className="text-xs text-gray-500">
            Las órdenes canceladas no se suman en los importes.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[180px_repeat(3,minmax(0,1fr))]">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
            <p className="text-sm font-bold">Cantidad de órdenes</p>
            <strong className="mt-3 block text-3xl text-[#14519d]">
              {totalsLoading ? (
                <TextSkeleton className="h-9 w-16" />
              ) : (
                filteredAllPurchaseOrders.length
              )}
            </strong>
            <span className="text-xs text-gray-500">
              {totalsLoading ? (
                <TextSkeleton className="h-3 w-32" />
              ) : (
                <>{filteredTotals.activeOrders} consideradas en los totales</>
              )}
            </span>
          </article>
          <FinancialTotalCard
            title="Total de gastos"
            totals={filteredTotals.expense}
            tone="expense"
            loading={totalsLoading}
          />
          <FinancialTotalCard
            title="Total de ingresos"
            totals={filteredTotals.income}
            tone="income"
            loading={totalsLoading}
          />
          <FinancialTotalCard
            title="Utilidades"
            totals={filteredTotals.utility}
            tone="utility"
            loading={totalsLoading}
          />
        </div>
      </section>

      {initialLoading ? (
        <ProjectTableSkeleton columnCount={9} rowCount={6} />
      ) : (
        <Table<PurchaseOrderRow>
          data={processedPurchaseOrders}
          getRowKey={(purchaseOrder) => purchaseOrder.purchaseOrderId}
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          loading={loading}
          columns={[
            { key: "code", label: "Código OC", width: "13rem" },
            { key: "supplierName", label: "Proveedor", width: "14rem" },
            {
              label: "Tipo",
              width: "7rem",
              render: (purchaseOrder) =>
                purchaseOrder.purchaseOrderType === "services"
                  ? "Servicios"
                  : "Materiales",
            },
            {
              label: "Moneda",
              width: "6rem",
              align: "center",
              render: (purchaseOrder) =>
                purchaseOrder.supplier?.currency ?? "-",
            },
            {
              label: "Gasto",
              width: "9rem",
              align: "right",
              permission: "finance.view",
              render: (purchaseOrder) => {
                const currency = purchaseOrder.supplier?.currency;
                return isCurrency(currency)
                  ? formatMoney(Number(purchaseOrder.purchaseAmount), currency)
                  : "-";
              },
            },
            {
              label: "Ingreso",
              width: "9rem",
              align: "right",
              permission: "finance.view",
              render: (purchaseOrder) => {
                const currency = purchaseOrder.supplier?.currency;
                return isCurrency(currency)
                  ? formatMoney(Number(purchaseOrder.saleAmount), currency)
                  : "-";
              },
            },
            {
              label: "Utilidad",
              width: "9rem",
              align: "right",
              permission: "finance.view",
              render: (purchaseOrder) => {
                const currency = purchaseOrder.supplier?.currency;
                const utility =
                  Number(purchaseOrder.saleAmount) -
                  Number(purchaseOrder.purchaseAmount);
                return (
                  <strong
                    className={
                      utility < 0 ? "text-red-700" : "text-emerald-700"
                    }
                  >
                    {isCurrency(currency)
                      ? formatMoney(utility, currency)
                      : "-"}
                  </strong>
                );
              },
            },
            {
              label: "Estado",
              width: "8rem",
              render: (purchaseOrder) => {
                const status = purchaseOrder.statusCode ?? purchaseOrder.status;
                const metadata = getPurchaseOrderStatusMetadata(status);
                return (
                  <EditableStatusBadge
                    label={metadata.label}
                    variant={metadata.variant}
                    options={getPurchaseOrderStatusOptions(status, can)}
                    loading={updatingStatus}
                    onChange={(option) =>
                      handleStatusChange(
                        purchaseOrder.purchaseOrderId,
                        option.value,
                      )
                    }
                    confirmChange={(option) =>
                      confirmStatusChange(option.value)
                    }
                    ariaLabel={`Cambiar estado de ${purchaseOrder.code}`}
                  />
                );
              },
            },
            {
              label: "Acciones",
              width: "8rem",
              render: (purchaseOrder) => (
                <div className="flex items-center gap-2">
                  {purchaseOrder.status === "Pendiente" ? (
                    <EditButton
                      onClick={() => handleEdit(purchaseOrder.purchaseOrderId)}
                    />
                  ) : (
                    <SeeButton
                      onClick={() => handleSee(purchaseOrder.purchaseOrderId)}
                    />
                  )}
                  <DeleteButton
                    onClick={() => handleDelete(purchaseOrder.purchaseOrderId)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
      {!loading && !processedPurchaseOrders.length && (
        <p className="mt-3 text-center text-gray-500">
          No hay resultados con esos filtros.
        </p>
      )}

      <DeleteConfirmDialog
        isOpen={pendingDeleteId !== null}
        title="Eliminar orden de compra"
        message="Esta acción no se puede deshacer. ¿Desea continuar?"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </>
  );
});

export default PurchaseOrderTable;
