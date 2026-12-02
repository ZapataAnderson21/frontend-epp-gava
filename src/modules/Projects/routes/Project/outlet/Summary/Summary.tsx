import { useAccess } from "../../../../../../permissions/AccessProvider";
import { Toaster } from "react-hot-toast";
import Permission from "../../../../../../common/auth/Permission";
import { ErrorMessage } from "../../../../../../common/error";
import { useCurrentUser } from "../../../../../../hooks";
import { useSummary } from "./hooks";
import {
  EconomicSummaryCard,
  ProjectInfoCard,
  ProjectProgressCard,
  ProjectTimelineCard,
  RecordsSummaryCard,
} from "./sections";

export default function Summary() {
  const { can } = useAccess();
  const completeFinance = [
    "finance.view",
    "orders.view",
    "incomes.view",
    "payroll.view",
    "cash.view",
  ].every(can);
  const { user } = useCurrentUser();
  const {
    project,
    projectId,
    loading,
    error,
    startDate,
    endDate,
    currency,
    setCurrency,
    pettyCashLoading,
    purchaseOrderSaleLoading,
    purchaseOrderPurchaseLoading,
    payrollTotalsLoading,
    serviceSaleLoading,
    pettyCashTotals,
    payrollTotalsAmounts,
    purchaseOrdersSaleTotals,
    purchaseOrdersPurchaseTotals,
    purchaseOrdersSaleTotalsByType,
    purchaseOrdersPurchaseTotalsByType,
    registeredIncomeTotals,
    utilitiesTotals,
  } = useSummary();

  if (error) return <ErrorMessage errorMessage={error} />;

  return (
    <div className="grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="flex min-w-0 flex-col gap-5">
        <ProjectInfoCard
          project={project}
          loading={loading}
          startDate={startDate}
          endDate={endDate}
        />

        <Permission user={user} permission="projects.view">
          <RecordsSummaryCard project={project} loading={loading} />
        </Permission>
      </div>

      <div className="min-w-0">
        <Permission user={user} permission="finance.view">
          {completeFinance ? (
            <EconomicSummaryCard
            currency={currency}
            setCurrency={setCurrency}
            purchaseOrderSaleLoading={purchaseOrderSaleLoading}
            purchaseOrderPurchaseLoading={purchaseOrderPurchaseLoading}
            payrollTotalsLoading={payrollTotalsLoading}
            serviceSaleLoading={serviceSaleLoading}
            pettyCashLoading={pettyCashLoading}
            loading={
              loading ||
              purchaseOrderSaleLoading ||
              purchaseOrderPurchaseLoading ||
              payrollTotalsLoading ||
              pettyCashLoading ||
              serviceSaleLoading
            }
            purchaseOrdersSaleTotals={purchaseOrdersSaleTotals}
            purchaseOrdersPurchaseTotals={purchaseOrdersPurchaseTotals}
            purchaseOrdersSaleTotalsByType={purchaseOrdersSaleTotalsByType}
            purchaseOrdersPurchaseTotalsByType={
              purchaseOrdersPurchaseTotalsByType
            }
            registeredIncomeTotals={registeredIncomeTotals}
            payrollTotalsAmounts={payrollTotalsAmounts}
            pettyCashTotals={pettyCashTotals}
            utilitiesTotals={utilitiesTotals}
            />
          ) : (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              El resumen económico requiere acceso a todas sus fuentes.
            </p>
          )}
        </Permission>
      </div>

      <div className="flex min-w-0 flex-col gap-5 lg:col-span-2 xl:col-span-1">
        <ProjectTimelineCard
          loading={loading}
          startDate={project?.startDate}
          endDate={project?.endDate}
        />
        <Permission permission="progress.view">
          <ProjectProgressCard projectId={projectId} />
        </Permission>
      </div>
    </div>
  );
}
