import type { ReactNode } from "react";

type SkeletonProps = {
  className?: string;
};

const pulse = "motion-safe:animate-pulse bg-slate-200";

export function TextSkeleton({ className = "h-4 w-24" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded ${pulse} ${className}`}
    />
  );
}

export function MetricCardSkeleton({
  title,
  className = "",
}: SkeletonProps & { title: ReactNode }) {
  return (
    <article
      className={`flex min-h-28 flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm ${className}`}
      aria-busy="true"
      aria-label={`Cargando ${String(title).toLocaleLowerCase()}`}
    >
      <h4 className="text-sm font-semibold text-slate-600">{title}</h4>
      <TextSkeleton className="h-7 w-28" />
    </article>
  );
}

export function ProjectTableSkeleton({
  columnCount = 5,
  rowCount = 6,
}: {
  columnCount?: number;
  rowCount?: number;
}) {
  const columns = Array.from({ length: columnCount });
  return (
    <div
      className="w-full overflow-hidden rounded-lg border border-gray-100 bg-white"
      aria-busy="true"
      aria-label="Cargando registros"
    >
      <div className="motion-safe:animate-pulse">
        <div
          className="grid gap-4 bg-gray-100 px-4 py-3"
          style={{
            gridTemplateColumns: `repeat(${columnCount}, minmax(7rem, 1fr))`,
          }}
        >
          {columns.map((_, index) => (
            <div key={index} className="h-4 rounded bg-slate-300" />
          ))}
        </div>
        {Array.from({ length: rowCount }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4 border-t border-gray-100 px-4 py-4"
            style={{
              gridTemplateColumns: `repeat(${columnCount}, minmax(7rem, 1fr))`,
            }}
          >
            {columns.map((_, columnIndex) => (
              <div
                key={columnIndex}
                className={`h-4 rounded bg-slate-200 ${
                  columnIndex === columnCount - 1 ? "max-w-20" : ""
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectSummarySkeleton() {
  return (
    <div
      className="flex min-h-52 items-center justify-center gap-6"
      aria-busy="true"
      aria-label="Cargando resumen del proyecto"
    >
      <div className={`size-32 rounded-full ${pulse}`} />
      <div className="flex w-36 flex-col gap-3">
        <TextSkeleton className="h-6 w-24" />
        <TextSkeleton className="h-4 w-full" />
        <TextSkeleton className="h-4 w-4/5" />
        <TextSkeleton className="h-2 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ProjectPayrollSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Cargando planillas y asistencias"
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Total pagado", "Trabajadores", "Semanas", "Asistencias"].map(
          (title) => (
            <MetricCardSkeleton key={title} title={title} />
          ),
        )}
      </section>
      <ProjectTableSkeleton columnCount={6} rowCount={5} />
    </div>
  );
}

export function ProjectInventorySkeleton() {
  return (
    <div
      className="flex w-full flex-col gap-6"
      aria-busy="true"
      aria-label="Cargando inventario del proyecto"
    >
      <section className="grid gap-4 md:grid-cols-3">
        {["Elementos", "Disponibles", "Asignados"].map((title) => (
          <MetricCardSkeleton key={title} title={title} />
        ))}
      </section>
      <div className="flex gap-6 border-b border-gray-200 pb-3">
        <TextSkeleton className="h-5 w-40" />
        <TextSkeleton className="h-5 w-32" />
      </div>
      <TextSkeleton className="h-10 w-full max-w-2xl rounded-md" />
      <ProjectTableSkeleton columnCount={6} rowCount={6} />
    </div>
  );
}

export function GanttSkeleton() {
  const widths = ["72%", "45%", "64%", "38%", "56%"];
  return (
    <div
      className="flex flex-col gap-5"
      aria-busy="true"
      aria-label="Cargando cronograma Gantt"
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Actividades", "Completadas", "En progreso", "Pendientes"].map(
          (title) => (
            <MetricCardSkeleton key={title} title={title} />
          ),
        )}
      </section>
      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white">
        <div className="grid grid-cols-[15rem_1fr] border-b bg-gray-50">
          <div className="border-r p-4 font-semibold text-slate-600">
            Actividad
          </div>
          <div className="grid grid-cols-6 gap-2 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <TextSkeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        </div>
        {widths.map((width, index) => (
          <div
            key={width}
            className="grid min-h-16 grid-cols-[15rem_1fr] border-b last:border-b-0"
          >
            <div className="border-r p-4">
              <TextSkeleton className={`h-4 ${index % 2 ? "w-32" : "w-44"}`} />
            </div>
            <div className="relative p-4">
              <div
                className={`h-6 rounded-md ${pulse}`}
                style={{ width, marginLeft: `${index * 4}%` }}
              />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
