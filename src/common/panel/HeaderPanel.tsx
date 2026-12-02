import type { ReactNode } from "react";

interface PanelProps {
  loading?: boolean;
  name: string;
  children?: ReactNode;
  titleAdornment?: ReactNode;
}

export default function HeaderPanel({
  name,
  children,
  loading,
  titleAdornment,
}: PanelProps) {
  return (
    <div className="flex flex-row flex-wrap gap-4 items-center justify-between w-full mb-4">
      <div className="flex flex-row flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold sm:mb-0">
          {loading ? "Cargando..." : name.toUpperCase()}
        </h1>
        {titleAdornment}
      </div>
      <div className="flex flex-row items-end justify-end w-full gap-2">
        {children}
      </div>
    </div>
  );
}
