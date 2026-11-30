import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Select } from "../../components";
import type { Project } from "../../data/types";

interface ProjectSelectionModalProps {
  isOpen: boolean;
  projects: Project[];
  onClose: () => void;
  onConfirm: (projectId: number) => void;
}

export default function ProjectSelectionModal({
  isOpen,
  projects,
  onClose,
  onConfirm,
}: ProjectSelectionModalProps) {
  const [projectId, setProjectId] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setProjectId(0);
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const projectOptions = [
    { value: 0, label: "Selecciona un proyecto" },
    ...projects.map((project) => ({
      value: project.projectId,
      label: project.name,
    })),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-order-project-title"
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="purchase-order-project-title"
              className="text-lg font-extrabold text-gray-900"
            >
              Selecciona el proyecto
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              La nueva orden de compra se registrará dentro del proyecto elegido.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selección de proyecto"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <label className="mt-6 flex flex-col gap-2 text-sm font-semibold text-gray-700">
          Proyecto
          <Select<number>
            name="purchase-order-project"
            value={projectId}
            onChange={setProjectId}
            options={projectOptions}
            ariaLabel="Proyecto de la nueva orden de compra"
            portal
          />
        </label>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-md border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!projectId}
            onClick={() => onConfirm(projectId)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#0047a3] px-4 text-sm font-bold text-white hover:bg-[#003577] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus aria-hidden="true" className="size-4" />
            Crear orden de compra
          </button>
        </div>
      </section>
    </div>
  );
}
