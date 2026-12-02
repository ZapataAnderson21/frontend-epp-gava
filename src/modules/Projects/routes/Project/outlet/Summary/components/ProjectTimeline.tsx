import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  TriangleAlert,
} from "lucide-react";
import { ProjectSummarySkeleton } from "../../../../../../../common/loading";

interface ProjectTimelineProps {
  loading?: boolean;
  startDate?: string | null;
  endDate?: string | null;
}

const DAY_IN_MS = 1000 * 60 * 60 * 24;

function parseDateOnlyAsLocal(dateStr: string | null | undefined): Date | null {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split("T")[0].split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function formatDate(date: Date | null): string {
  if (!date) return "—";
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ProjectTimeline({
  loading = false,
  startDate,
  endDate,
}: ProjectTimelineProps) {
  if (loading) return <ProjectSummarySkeleton />;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = parseDateOnlyAsLocal(startDate);
  const end = parseDateOnlyAsLocal(endDate);

  if (!start || !end) {
    return (
      <div className="flex flex-col items-center justify-center py-4 text-center text-slate-500">
        <CalendarClock className="mb-2 size-7 text-slate-400" aria-hidden="true" />
        <span className="text-sm font-semibold text-slate-700">
          Sin fechas configuradas
        </span>
        <span className="mt-1 text-xs">
          Edita el proyecto para agregar fechas
        </span>
      </div>
    );
  }

  const totalDays = Math.max(0, Math.ceil((end.getTime() - start.getTime()) / DAY_IN_MS));
  const rawDaysElapsed = Math.ceil((today.getTime() - start.getTime()) / DAY_IN_MS);
  const rawDaysRemaining = Math.ceil((end.getTime() - today.getTime()) / DAY_IN_MS);
  const daysElapsed = Math.min(totalDays, Math.max(0, rawDaysElapsed));
  const progress = Math.min(
    100,
    Math.max(0, Math.round((daysElapsed / Math.max(1, totalDays)) * 100)),
  );
  const isNotStarted = today < start;
  const isOverdue = today > end;
  const isNearEnd = !isNotStarted && !isOverdue && rawDaysRemaining <= 7;
  const statusColor = isOverdue
    ? "#dc2626"
    : isNearEnd
      ? "#d97706"
      : isNotStarted
        ? "#64748b"
        : "#2563eb";
  const temporalMessage = isNotStarted
    ? `Comienza en ${Math.max(0, -rawDaysElapsed)} días`
    : isOverdue
      ? `Finalizó hace ${Math.abs(rawDaysRemaining)} días`
      : `${Math.max(0, rawDaysRemaining)} días restantes`;

  const size = 108;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (progress / 100) * circumference;
  const items = [
    { label: "Inicio", value: formatDate(start), icon: CalendarCheck },
    { label: "Fin", value: formatDate(end), icon: CalendarX },
    { label: "Duración", value: `${totalDays} días`, icon: CalendarClock },
    {
      label: "Días transcurridos",
      value: `${daysElapsed}`,
      icon: CalendarClock,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-center gap-5">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={statusColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              style={{ strokeDasharray: circumference, strokeDashoffset: progressOffset }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <strong className="text-xl font-extrabold tabular-nums text-slate-900">
              {progress}%
            </strong>
            <span className="text-[11px] text-slate-500">Tiempo</span>
          </div>
        </div>

        <div className="min-w-40 text-center sm:text-left">
          <p className="text-sm font-semibold text-slate-800">{temporalMessage}</p>
          <p className="mt-1 text-xs text-slate-500">
            Progreso temporal, independiente del avance de actividades.
          </p>
          {(isNearEnd || isOverdue) && (
            <div className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${isOverdue ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
              <TriangleAlert className="size-3.5" aria-hidden="true" />
              {isOverdue ? "Período programado finalizado" : "Fecha final próxima"}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 rounded-lg p-2 hover:bg-slate-50">
            <item.icon className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[11px] text-slate-500">{item.label}</span>
              <span className="block truncate text-xs font-bold tabular-nums text-slate-800">{item.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-1 flex justify-between text-[11px] text-slate-500">
          <span>Progreso temporal</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-200"
            style={{ width: `${progress}%`, backgroundColor: statusColor }}
          />
        </div>
      </div>
    </div>
  );
}
