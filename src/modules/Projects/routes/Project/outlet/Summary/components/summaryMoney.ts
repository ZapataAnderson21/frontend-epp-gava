import type { SummaryCurrency } from "./CurrencyToggle";

const CURRENCY_SYMBOL: Record<SummaryCurrency, string> = {
  PEN: "S/",
  USD: "US$",
};

const NUMBER_FORMATTER = new Intl.NumberFormat("es-PE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatSummaryMoney(
  value: number,
  currency: SummaryCurrency,
): string {
  return `${CURRENCY_SYMBOL[currency]} ${NUMBER_FORMATTER.format(value)}`;
}
