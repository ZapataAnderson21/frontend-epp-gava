interface LoadingSkeletonTableProps {
  columnCount?: number;
  rowCount?: number;
}

export default function LoadingSkeletonTable({
  columnCount = 3,
  rowCount = 5,
}: LoadingSkeletonTableProps) {
  const columns = Array.from({ length: columnCount });

  return (
    <div
      className="w-full overflow-x-auto rounded-lg border border-gray-200"
      aria-busy="true"
      aria-label="Cargando datos de la tabla"
    >
      <div className="animate-pulse">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {columns.map((_, columnIndex) => (
                <th
                  key={columnIndex}
                  scope="col"
                  className="px-6 py-3 text-left"
                >
                  <div className="h-5 rounded bg-gray-300" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {Array.from({ length: rowCount }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((__, columnIndex) => (
                  <td key={columnIndex} className="px-6 py-4 whitespace-nowrap">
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
