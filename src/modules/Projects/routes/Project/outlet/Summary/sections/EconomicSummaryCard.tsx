import { Scale, TrendingDown, TrendingUp } from "lucide-react";
import { TextSkeleton } from "../../../../../../../common/loading";
import type {
  AmountsByCurrency,
  AmountsByPurchaseOrderType,
} from "../types";
import {
  CurrencyToggle,
  formatSummaryMoney,
  MoneyTrendCard,
  type SummaryCurrency,
} from "../components";

interface EconomicSummaryCardProps {
  currency: SummaryCurrency;
  setCurrency: (currency: SummaryCurrency) => void;
  purchaseOrderSaleLoading: boolean;
  purchaseOrderPurchaseLoading: boolean;
  payrollTotalsLoading: boolean;
  serviceSaleLoading: boolean;
  pettyCashLoading: boolean;
  loading: boolean;
  purchaseOrdersSaleTotals: AmountsByCurrency;
  purchaseOrdersPurchaseTotals: AmountsByCurrency;
  purchaseOrdersSaleTotalsByType: AmountsByPurchaseOrderType;
  purchaseOrdersPurchaseTotalsByType: AmountsByPurchaseOrderType;
  registeredIncomeTotals: AmountsByCurrency;
  payrollTotalsAmounts: AmountsByCurrency;
  pettyCashTotals: AmountsByCurrency;
  utilitiesTotals: AmountsByCurrency;
}

interface SectionHeadingProps {
  icon: typeof TrendingUp;
  title: string;
  total: number;
  currency: SummaryCurrency;
  loading: boolean;
}

function SectionHeading({
  icon: Icon,
  title,
  total,
  currency,
  loading,
}: SectionHeadingProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-3 pb-2">
      <div className="flex items-center gap-2 font-semibold text-slate-800">
        <Icon className="size-4 text-[#0047A3]" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <span className="shrink-0 text-base font-bold tabular-nums text-slate-900">
        {loading ? (
          <TextSkeleton className="h-5 w-28" />
        ) : (
          formatSummaryMoney(total, currency)
        )}
      </span>
    </div>
  );
}

export default function EconomicSummaryCard({
  currency,
  setCurrency,
  purchaseOrderSaleLoading,
  purchaseOrderPurchaseLoading,
  payrollTotalsLoading,
  serviceSaleLoading,
  pettyCashLoading,
  loading,
  purchaseOrdersSaleTotals,
  purchaseOrdersPurchaseTotals,
  purchaseOrdersSaleTotalsByType,
  purchaseOrdersPurchaseTotalsByType,
  registeredIncomeTotals,
  payrollTotalsAmounts,
  pettyCashTotals,
  utilitiesTotals,
}: EconomicSummaryCardProps) {
  const totalExpenses =
    (purchaseOrdersPurchaseTotals[currency] ?? 0) +
    (payrollTotalsAmounts[currency] ?? 0) +
    (pettyCashTotals[currency] ?? 0);
  const totalExpensesLoading =
    purchaseOrderPurchaseLoading || payrollTotalsLoading || pettyCashLoading;
  const totalIncome =
    (purchaseOrdersSaleTotals[currency] ?? 0) +
    (registeredIncomeTotals[currency] ?? 0);
  const totalIncomeLoading = purchaseOrderSaleLoading || serviceSaleLoading;
  const utility = utilitiesTotals[currency] ?? 0;
  const utilityTone =
    utility > 0
      ? "text-emerald-700"
      : utility < 0
        ? "text-red-700"
        : "text-slate-700";

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold text-slate-900">
          Resumen económico
        </h3>
        <CurrencyToggle currency={currency} onChange={setCurrency} />
      </div>

      <div className="space-y-6">
        <section>
          <SectionHeading
            icon={TrendingUp}
            title="Ingresos"
            total={totalIncome}
            currency={currency}
            loading={totalIncomeLoading}
          />
          <div className="divide-y divide-slate-100">
            <MoneyTrendCard loading={purchaseOrderSaleLoading} title="Materiales" currency={currency} amountsByCurrency={purchaseOrdersSaleTotalsByType.materials} />
            <MoneyTrendCard loading={purchaseOrderSaleLoading} title="Servicios" currency={currency} amountsByCurrency={purchaseOrdersSaleTotalsByType.services} />
            <MoneyTrendCard loading={serviceSaleLoading} title="Ingresos registrados" currency={currency} amountsByCurrency={registeredIncomeTotals} />
          </div>
        </section>

        <section>
          <SectionHeading
            icon={TrendingDown}
            title="Gastos"
            total={totalExpenses}
            currency={currency}
            loading={totalExpensesLoading}
          />
          <div className="divide-y divide-slate-100">
            <MoneyTrendCard loading={purchaseOrderPurchaseLoading} title="Materiales" currency={currency} amountsByCurrency={purchaseOrdersPurchaseTotalsByType.materials} />
            <MoneyTrendCard loading={purchaseOrderPurchaseLoading} title="Servicios" currency={currency} amountsByCurrency={purchaseOrdersPurchaseTotalsByType.services} />
            <MoneyTrendCard loading={payrollTotalsLoading} title="Planillas" currency={currency} amountsByCurrency={payrollTotalsAmounts} />
            <MoneyTrendCard loading={pettyCashLoading} title="Caja chica" currency={currency} amountsByCurrency={pettyCashTotals} />
          </div>
        </section>

        <section className="border-t border-slate-200 pt-5">
          <div className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-4">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Scale className="size-4 text-[#0047A3]" aria-hidden="true" />
              <span>Utilidad neta</span>
            </div>
            <span className={`shrink-0 text-lg font-extrabold tabular-nums ${utilityTone}`}>
              {loading ? <TextSkeleton className="h-6 w-32" /> : formatSummaryMoney(utility, currency)}
            </span>
          </div>
        </section>
      </div>
    </section>
  );
}
