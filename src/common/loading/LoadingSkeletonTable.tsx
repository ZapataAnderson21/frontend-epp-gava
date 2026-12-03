interface LoadingSkeletonTableProps {
  columnCount?: number;
  rowCount?: number;
  variant?: "list" | "compact" | "editable-grid" | "document";
  minWidth?: string;
}

export default function LoadingSkeletonTable({
  columnCount = 3,
  rowCount = 5,
  variant = "list",
  minWidth,
}: LoadingSkeletonTableProps) {
  const columns = Array.from({ length: columnCount });
  const compact = variant === "compact" || variant === "editable-grid";
  const cellPadding = compact ? "px-3 py-2" : "px-4 py-3";

  return (
    <div
      className="w-full overflow-x-auto rounded-xl border border-slate-200"
      aria-busy="true"
      aria-label="Cargando datos de la tabla"
    >
      <div className="animate-pulse">
        <table
          className="min-w-full divide-y divide-slate-100"
          style={{ minWidth }}
        >
          <thead className="bg-slate-50">
            <tr>
              {columns.map((_, columnIndex) => (
                <th
                  key={columnIndex}
                  scope="col"
                  className={`${cellPadding} text-left`}
                >
                  <div className="h-5 rounded bg-gray-300" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {Array.from({ length: rowCount }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((__, columnIndex) => (
                  <td
                    key={columnIndex}
                    className={`${cellPadding} whitespace-nowrap`}
                  >
                    <div className="h-5 rounded bg-gray-300" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
