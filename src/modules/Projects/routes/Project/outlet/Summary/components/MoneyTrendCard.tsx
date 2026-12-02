import { TextSkeleton } from "../../../../../../../common/loading";
import type { AmountsByCurrency } from "../types";
import type { SummaryCurrency } from "./CurrencyToggle";
import { formatSummaryMoney } from "./summaryMoney";

interface Props {
  loading: boolean;
  title: string;
  amountsByCurrency: AmountsByCurrency;
  currency: SummaryCurrency;
}

export default function MoneyTrendCard({
  loading,
  title,
  amountsByCurrency,
  currency,
}: Props) {
  const value = amountsByCurrency[currency] ?? 0;

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-50">
      <span className="text-slate-600">{title}</span>
      <span className="shrink-0 font-semibold tabular-nums text-slate-800">
        {loading ? (
          <TextSkeleton className="h-4 w-24" />
        ) : (
          formatSummaryMoney(value, currency)
        )}
      </span>
    </div>
  );
}
