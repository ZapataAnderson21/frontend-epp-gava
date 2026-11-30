import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  action?: ReactNode;
  description?: ReactNode;
}

export default function PageHeader({
  title,
  action,
  description,
}: PageHeaderProps) {
  return (
    <header className="mb-4 flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-gray-800">
          {title.toUpperCase()}
        </h1>
        {description ? (
          <div className="mt-1 text-sm text-gray-500">{description}</div>
        ) : null}
      </div>
      {action ? <div className="shrink-0 self-start sm:self-auto">{action}</div> : null}
    </header>
  );
}

