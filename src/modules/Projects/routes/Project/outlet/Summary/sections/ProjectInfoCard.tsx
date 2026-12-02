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
    <div className="flex h-full w-full flex-col gap-2 rounded-xl border border-gray-50 bg-white px-5 py-7 shadow-sm">
      <h3 className="text-lg font-extrabold text-gray-800">
        Información del Proyecto
      </h3>
      <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <div>
          <h4 className="font-bold">Código</h4>
          <div
            className="flex w-fit cursor-pointer items-center gap-2"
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
          </div>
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

        <div className="col-span-2">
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

        <div className="col-span-1 md:col-span-2">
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
    </div>
  );
}
