function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} />;
}

function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-md border border-gray-200 bg-white p-4 shadow-sm ${className}`}
    >
      <SkeletonBlock className="h-3 w-24" />
      <SkeletonBlock className="mt-3 h-7 w-2/3" />
      <SkeletonBlock className="mt-2 h-3 w-1/2" />
    </div>
  );
}

function SkeletonTable({
  columns,
  rows = 5,
}: {
  columns: number;
  rows?: number;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-gray-200 bg-white">
      <div
        className="grid gap-4 bg-gray-50 px-4 py-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(5rem, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <SkeletonBlock key={index} className="h-3" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div
          key={row}
          className="grid gap-4 border-t border-gray-100 px-4 py-4"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(5rem, 1fr))`,
          }}
        >
          {Array.from({ length: columns }).map((_, column) => (
            <SkeletonBlock key={column} className="h-4" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ProtectionDashboardSkeleton({
  monthLabel,
}: {
  monthLabel: string;
}) {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-7"
      aria-label="Cargando inventario de protección"
    >
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="text-xl font-extrabold">
            Elemento de Protección Personal
          </h2>
          <div className="min-h-[360px] rounded-md border border-gray-200 bg-white p-5 shadow-sm">
            <p className="mb-5 text-center text-base font-bold uppercase text-gray-500">
              Cantidad de EP pedidos - {monthLabel}
            </p>
            <div className="flex h-72 items-end gap-5 overflow-hidden border-b border-l border-gray-200 px-5 pb-8">
              {[45, 70, 38, 84, 58, 92].map((height, index) => (
                <div
                  key={index}
                  className="flex w-16 shrink-0 flex-col items-center justify-end gap-2"
                >
                  <SkeletonBlock className="h-3 w-8" />
                  <SkeletonBlock className="w-9" />
                  <span
                    className="w-9 animate-pulse rounded-t bg-slate-200"
                    style={{ height }}
                  />
                  <SkeletonBlock className="h-3 w-14" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <SkeletonBlock className="h-7 w-2/3" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
          <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
            <SkeletonBlock className="h-5 w-40" />
            <div className="mt-4 flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <SkeletonBlock key={index} className="h-16 w-full" />
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold">Últimos Movimientos</h2>
        <SkeletonTable columns={7} />
      </section>
    </div>
  );
}

export function BirthdayDashboardSkeleton({
  monthLabel,
  year,
}: {
  monthLabel: string;
  year: number;
}) {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando cumpleaños"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-extrabold">
          Cumpleaños de {monthLabel} {year}
        </h2>
        <SkeletonBlock className="h-3 w-64" />
      </div>
      <SkeletonTable columns={6} />
    </section>
  );
}

export function PurchaseOrdersDashboardSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando órdenes de compra"
      className="flex min-w-0 flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-extrabold">Órdenes de Compra</h2>
        <SkeletonBlock className="h-3 w-full max-w-xl" />
      </div>
      <div className="grid gap-3 rounded-md border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-10 w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <SkeletonBlock className="h-80 w-full rounded-md" />
        <SkeletonBlock className="h-80 w-full rounded-md" />
      </div>
      <div className="grid min-w-0 gap-6 xl:grid-cols-2">
        <SkeletonBlock className="h-64 w-full rounded-md" />
        <SkeletonBlock className="h-64 w-full rounded-md" />
      </div>
      <SkeletonTable columns={6} rows={4} />
      <SkeletonTable columns={7} rows={5} />
    </section>
  );
}

export function ExpirationFilterSkeleton() {
  return <SkeletonBlock className="h-10 w-52" />;
}

export function DocumentExpirationContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando vencimientos"
      className="flex flex-col gap-5"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <SkeletonTable columns={6} />
    </div>
  );
}
