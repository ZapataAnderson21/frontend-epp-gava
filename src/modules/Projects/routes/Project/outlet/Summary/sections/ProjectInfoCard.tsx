import {
  Calendar as TbCalendar,
  Copy as MdOutlineContentCopy,
  MapPin as TbLocation,
} from "lucide-react";
import toast from "react-hot-toast";
import { TextSkeleton } from "../../../../../../../common/loading";
import type { Project } from "../../../../../../../data/types";
import { getProjectTypeLabel } from "../../../../../projectTypes";

interface ProjectInfoCardProps {
  project: Project | null;
  loading: boolean;
  startDate: string;
  endDate: string;
}

const formatDate = (value: string) =>
  value ? value.split("-").reverse().join("/") : "";

export default function ProjectInfoCard({
  project,
  loading,
  startDate,
  endDate,
}: ProjectInfoCardProps) {
  const copyCode = () => {
    if (project?.code) {
      navigator.clipboard.writeText(project.code);
      toast("Código copiado al portapapeles", {
        icon: <MdOutlineContentCopy />,
      });
    }
  };

  return (
    <section className="flex w-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-extrabold text-gray-800">
        Información del Proyecto
      </h3>
      <div className="grid w-full grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
        <div>
          <h4 className="font-bold">Código</h4>
          <button
            type="button"
            aria-label="Copiar código del proyecto"
            className="flex w-fit items-center gap-2 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-[#0047A3] focus-visible:ring-offset-2"
            onClick={copyCode}
          >
            <MdOutlineContentCopy className="size-4 text-gray-700" />
            <span className="text-xs text-gray-500">
              {loading ? (
                <TextSkeleton className="h-3 w-24" />
              ) : (
                project?.code || "N/A"
              )}
            </span>
          </button>
        </div>

        <div>
          <h4 className="font-bold">Ubicación</h4>
          <div className="flex items-center justify-start gap-2">
            <TbLocation className="size-4 text-gray-700" />
            <span className="text-xs text-gray-500">
              {loading ? (
                <TextSkeleton className="h-3 w-32" />
              ) : (
                project?.location || "—"
              )}
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-bold">Tipo</h4>
          <span className="text-xs text-gray-500">
            {loading ? (
              <TextSkeleton className="h-3 w-20" />
            ) : (
              getProjectTypeLabel(project?.type)
            )}
          </span>
        </div>

        <div>
          <h4 className="font-bold">Duración</h4>
          <div className="flex items-center gap-2">
            <TbCalendar className="size-4 text-gray-700" />
            <span className="text-xs text-gray-500">
              {loading ? (
                <TextSkeleton className="h-3 w-40" />
              ) : startDate ? (
                [formatDate(startDate), formatDate(endDate)].join(" - ")
              ) : (
                "—"
              )}
            </span>
          </div>
        </div>

        <div className="sm:col-span-2">
          <h4 className="font-bold">Descripción</h4>
          <span className="text-xs text-gray-500">
            {loading ? (
              <span className="flex flex-col gap-2 pt-1">
                <TextSkeleton className="h-3 w-full" />
                <TextSkeleton className="h-3 w-4/5" />
              </span>
            ) : (
              project?.description || "N/A"
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
