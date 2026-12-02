import { ProjectTimeline } from "../components";

interface ProjectTimelineCardProps {
  loading: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
}

export default function ProjectTimelineCard({
  loading,
  startDate,
  endDate,
}: ProjectTimelineCardProps) {
  return (
    <section className="flex w-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between">
        <h3 className="text-lg font-extrabold text-gray-800">
          Tiempo del Proyecto
        </h3>
      </div>
      <ProjectTimeline
        loading={loading}
        startDate={startDate}
        endDate={endDate}
      />
    </section>
  );
}
