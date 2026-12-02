import { Link } from "react-router-dom";
import { TextSkeleton } from "../../../../../../../common/loading";
import type { Project } from "../../../../../../../data/types";
import { useAccess } from "../../../../../../../permissions/AccessProvider";
import ColumnCard from "../components/ColumnCard";

interface RecordsSummaryCardProps {
  project: Project | null;
  loading?: boolean;
}

interface RecordRowProps {
  label: string;
  count: number;
  loading: boolean;
  to: string;
}

function RecordRow({ label, count, loading, to }: RecordRowProps) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-4 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047A3]"
      aria-label={`Ver ${count} ${label.toLocaleLowerCase("es-PE")}`}
    >
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold tabular-nums text-slate-900">
        {loading ? <TextSkeleton className="h-4 w-8" /> : count}
      </span>
    </Link>
  );
}

export default function RecordsSummaryCard({
  project,
  loading = false,
}: RecordsSummaryCardProps) {
  const { can } = useAccess();
  const rows = [
    {
      permission: "orders.view",
      label: "Órdenes de compra",
      count: project?.purchaseOrders?.length ?? 0,
      to: "purchase-orders",
    },
    {
      permission: "requests.view",
      label: "Requerimientos",
      count: project?.requests?.length ?? 0,
      to: "requests",
    },
    {
      permission: "cash.view",
      label: "Caja chica",
      count: project?.pettyCashes?.length ?? 0,
      to: "petty-cash",
    },
    {
      permission: "incomes.view",
      label: "Ingresos",
      count: project?.serviceSales?.length ?? 0,
      to: "incomes",
    },
    {
      permission: "emergencies.view",
      label: "Emergencias",
      count: project?.emergencies?.length ?? 0,
      to: "emergencies",
    },
  ];

  return (
    <ColumnCard title="Resumen de registros">
      <div className="w-full divide-y divide-slate-100">
        {rows
          .filter((row) => can(row.permission))
          .map((row) => (
            <RecordRow key={row.to} {...row} loading={loading} />
          ))}
      </div>
    </ColumnCard>
  );
}
