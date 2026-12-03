import { motion } from "framer-motion";
import { LoadingSkeletonTable } from "../loading";
import { useAccess } from "../../permissions/AccessProvider";
import Pagination from "./Pagination";
import type { PaginationMeta } from "./pagination.types";
import { usePagination } from "./usePagination";
import { DEFAULT_PAGE_SIZE } from "./pagination.constants";

export type TableVariant = "list" | "compact" | "editable-grid" | "document";
export type TablePaginationMode = "server" | "client" | "none";

export type Column<T> = {
  key?: keyof T;
  label: string;
  width?: string;
  truncate?: boolean;
  wrap?: boolean;
  numeric?: boolean;
  render?: (row: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  permission?: string;
  headerClassName?: string;
  cellClassName?: string;
};

interface TableProps<T> {
  data: T[];
  columns: readonly Column<T>[];
  variant?: TableVariant;
  paginationMode?: TablePaginationMode;
  itemsPerPage?: number;
  enablePagination?: boolean;
  pagination?: PaginationMeta | null;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  loading?: boolean;
  error?: string | null;
  emptyMessage?: React.ReactNode;
  zebra?: boolean;
  skeletonRows?: number;
  minWidth?: string;
  rowClassName?: (row: T, index: number) => string | undefined;
  getRowKey?: (row: T, index: number) => React.Key;
}

const variantStyles: Record<
  TableVariant,
  { table: string; header: string; cell: string }
> = {
  list: {
    table: "text-sm text-slate-700",
    header: "px-4 py-3 text-[13px]",
    cell: "px-4 py-3",
  },
  compact: {
    table: "text-xs text-slate-700",
    header: "px-3 py-2 text-xs",
    cell: "px-3 py-2",
  },
  "editable-grid": {
    table: "text-xs text-slate-800",
    header: "px-3 py-2 text-xs",
    cell: "px-3 py-2 align-top",
  },
  document: {
    table: "text-xs text-slate-800",
    header: "px-4 py-3 text-xs",
    cell: "px-4 py-3 align-top",
  },
};

export default function Table<T>({
  data,
  columns: requestedColumns,
  variant = "list",
  paginationMode,
  itemsPerPage = DEFAULT_PAGE_SIZE,
  enablePagination = true,
  pagination,
  onPageChange,
  onPageSizeChange,
  loading = false,
  error,
  emptyMessage = "No se encontraron registros.",
  zebra,
  skeletonRows = 5,
  minWidth,
  rowClassName,
  getRowKey,
}: TableProps<T>) {
  const { can } = useAccess();
  const columns = requestedColumns.filter(
    (column) => !column.permission || can(column.permission),
  );
  const localPagination = usePagination({ data, itemsPerPage });
  const resolvedPaginationMode: TablePaginationMode =
    paginationMode ??
    (pagination && onPageChange
      ? "server"
      : enablePagination
        ? "client"
        : "none");
  const usesServerPagination = resolvedPaginationMode === "server";
  const usesClientPagination = resolvedPaginationMode === "client";
  const displayData = usesClientPagination
    ? localPagination.paginatedData
    : data;
  const currentPage = usesServerPagination
    ? (pagination?.currentPage ?? 1)
    : localPagination.currentPage;
  const totalPages = usesServerPagination
    ? (pagination?.totalPages ?? 0)
    : localPagination.totalPages;
  const totalItems = usesServerPagination
    ? (pagination?.totalItems ?? 0)
    : data.length;
  const pageSize = usesServerPagination
    ? (pagination?.pageSize ?? itemsPerPage)
    : itemsPerPage;
  const changePage = usesServerPagination
    ? (onPageChange ?? (() => undefined))
    : localPagination.goToPage;
  const showPagination = resolvedPaginationMode !== "none";
  const showZebra = zebra ?? variant === "list";
  const styles = variantStyles[variant];

  const rowVariants = {
    hidden: { opacity: 0, y: 1 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.2, delay: (index * 40) / 1000 },
    }),
  };

  const cellAlign = (align?: "left" | "center" | "right") =>
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";

  if (loading && data.length === 0) {
    return (
      <LoadingSkeletonTable
        columnCount={Math.max(columns.length, 1)}
        rowCount={skeletonRows}
        variant={variant}
        minWidth={minWidth}
      />
    );
  }

  return (
    <div className="w-full min-w-0">
      {loading && data.length > 0 ? (
        <div
          className="mb-2 flex items-center justify-end gap-2 text-xs font-medium text-slate-500"
          role="status"
          aria-live="polite"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#0047A3]" />
          Actualizando resultados…
        </div>
      ) : null}
      <div className="w-full min-w-0 overflow-y-hidden overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table
          className={`w-full min-w-full ${styles.table}`}
          style={{ minWidth }}
        >
          <colgroup>
            {columns.map((column, index) => (
              <col
                key={String(column.key ?? `col-${index}`)}
                style={{ width: column.width }}
              />
            ))}
          </colgroup>
          <thead className="bg-slate-50 font-semibold text-slate-700">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={String(column.key ?? `head-${index}`)}
                  scope="col"
                  className={`${styles.header} font-semibold ${
                    column.truncate ? "truncate" : ""
                  } ${column.numeric ? "tabular-nums" : ""} ${
                    column.headerClassName ?? ""
                  } ${cellAlign(column.align)}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            aria-busy={loading}
            className={loading ? "opacity-60 transition-opacity" : undefined}
          >
            {error ? (
              <tr className="border-t border-slate-100">
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="px-4 py-10 text-center text-sm text-red-700"
                  role="alert"
                >
                  {error}
                </td>
              </tr>
            ) : null}
            {!error && displayData.length === 0 ? (
              <tr className="border-t border-slate-100">
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : null}
            {!error
              ? displayData.map((item, index) => {
                  const customClass = rowClassName?.(item, index);
                  const zebraClass =
                    showZebra && index % 2 !== 0
                      ? "bg-slate-50/60"
                      : "bg-white";
                  const rowClasses = `border-t border-slate-100 transition-colors hover:bg-[#eff5ff] ${zebraClass} ${customClass ?? ""}`;

                  return (
                    <motion.tr
                      key={getRowKey?.(item, index) ?? index}
                      className={rowClasses}
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      custom={index}
                    >
                      {columns.map((column, columnIndex) => (
                        <td
                          key={String(column.key ?? `cell-${columnIndex}`)}
                          className={`${styles.cell} ${
                            column.truncate
                              ? "max-w-0 truncate"
                              : column.wrap
                                ? "whitespace-normal break-words"
                                : "whitespace-nowrap"
                          } ${column.numeric ? "tabular-nums" : ""} ${
                            column.cellClassName ?? ""
                          } ${cellAlign(column.align)}`}
                        >
                          {column.render
                            ? column.render(item)
                            : String(item[column.key as keyof T] ?? "")}
                        </td>
                      ))}
                    </motion.tr>
                  );
                })
              : null}
          </tbody>
        </table>
      </div>

      {showPagination ? (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={changePage}
          onPageSizeChange={usesServerPagination ? onPageSizeChange : undefined}
          disabled={loading}
        />
      ) : null}
    </div>
  );
}
