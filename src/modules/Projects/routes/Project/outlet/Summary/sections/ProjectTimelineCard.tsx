import { StatusBadge } from "../../../../../../../common/status";
import { getProjectStatusMetadata } from "../../../../../projectStatusConfig";
import { ProjectTimeline } from "../components";

interface ProjectTimelineCardProps {
  loading: boolean;
  status: string | undefined;
  startDate: string | undefined;
  endDate: string | undefined;
}

export default function ProjectTimelineCard({
  loading,
  status,
  startDate,
  endDate,
}: ProjectTimelineCardProps) {
  const statusMetadata = getProjectStatusMetadata(status ?? "");

  return (
    <div className="flex flex-col w-full bg-white border border-gray-50 rounded-xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between mb-4">
        <h3 className="text-lg font-extrabold text-gray-800">
          Tiempo del Proyecto
        </h3>
        <StatusBadge
          label={statusMetadata.label}
          variant={statusMetadata.variant}
        />
      </div>
      <ProjectTimeline
        loading={loading}
        startDate={startDate}
        endDate={endDate}
      />
    </div>
  );
}
