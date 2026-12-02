import { useNavigate } from "react-router-dom";
import { ProjectProgress } from "../components";

interface ProjectProgressCardProps {
  projectId: string | undefined;
}

export default function ProjectProgressCard({ projectId }: ProjectProgressCardProps) {
  const navigate = useNavigate();

  return (
    <section className="flex w-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between">
        <h3 className="text-lg font-extrabold text-gray-800">Avance del Proyecto</h3>
      </div>
      <ProjectProgress
        projectId={projectId}
        onOpenGantt={() => navigate(`/admin/projects/${projectId}/progress`)}
      />
    </section>
  );
}
