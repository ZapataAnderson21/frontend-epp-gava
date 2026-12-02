import {
  LoaderCircle as CgSpinner,
  FileSpreadsheet as FaFileExcel,
} from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import Permission from "../../../../../../common/auth/Permission";
import { AddButton, SecondaryButton } from "../../../../../../common/button";
import { ErrorMessage } from "../../../../../../common/error";
import { PageHeader } from "../../../../../../common/list";
import { MetricCardSkeleton } from "../../../../../../common/loading";
import { pettyCashApi } from "../../../../../../data/apiUrl";
import { useCurrentUser, useFetch } from "../../../../../../hooks";
import { NewPettyCash, PettyCash, PettyCashTable } from "./";

import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";

function PettyCashMetricCard({
  title,
  amount,
  loading,
}: {
  title: string;
  amount: number | null;
  loading: boolean;
}) {
  if (loading) return <MetricCardSkeleton title={title} />;

  return (
    <motion.article
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="col-span-1 flex min-h-28 flex-col gap-2 rounded-xl border border-gray-100 bg-white p-4 text-base font-bold shadow-sm"
    >
      <h4 className="text-lg font-bold">{title}</h4>
      <p className="flex-1 text-xl font-extrabold">
        S/ {Number(amount).toFixed(2)}
      </p>
    </motion.article>
  );
}

export default function PettyCashes() {
  const { user } = useCurrentUser();

  const { id: projectId } = useParams<{ id: string }>();

  const [reFetch, setReFetch] = useState(0);
  const [exporting, setExporting] = useState(false);
  const { data: mealsAmount, loading: mealsAmountLoading } = useFetch<number>(
    `${pettyCashApi}sum/${projectId}/meals`,
    [projectId, reFetch],
  );
  const { data: fuelAmount, loading: fuelAmountLoading } = useFetch<number>(
    `${pettyCashApi}sum/${projectId}/fuel`,
    [projectId, reFetch],
  );
  const { data: transportAmount, loading: transportAmountLoading } =
    useFetch<number>(`${pettyCashApi}sum/${projectId}/transport`, [
      projectId,
      reFetch,
    ]);
  const { data: suppliesAmount, loading: suppliesAmountLoading } =
    useFetch<number>(`${pettyCashApi}sum/${projectId}/supplies`, [
      projectId,
      reFetch,
    ]);
  const { data: safetyEquipmentAmount, loading: safetyEquipmentAmountLoading } =
    useFetch<number>(`${pettyCashApi}sum/${projectId}/safety_equipment`, [
      projectId,
      reFetch,
    ]);
  const { data: servicesAmount, loading: servicesAmountLoading } =
    useFetch<number>(`${pettyCashApi}sum/${projectId}/services`, [
      projectId,
      reFetch,
    ]);
  const { data: otherAmount, loading: otherAmountLoading } = useFetch<number>(
    `${pettyCashApi}sum/${projectId}/other`,
    [projectId, reFetch],
  );
  const [showRightPanel, setShowRightPanel] = useState("");
  const [selectedPettyCashId, setSelectedPettyCashId] = useState<number | null>(
    null,
  );

  const successAction = () => {
    setReFetch((prev) => prev + 1);
  };

  if (!projectId || isNaN(Number(projectId)) || Number(projectId) <= 0)
    return <ErrorMessage errorMessage="No se encontró el proyecto." />;

  const handleSeeDetail = (id: number) => {
    setSelectedPettyCashId(id);
    setShowRightPanel("detail");
  };

  const closeAction = () => {
    setShowRightPanel("");
    setSelectedPettyCashId(null);
  };

  const handleExportExcel = async () => {
    const exportPromise = async () => {
      setExporting(true);
      const response = await fetch(
        `${pettyCashApi}project/${projectId}/excel`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Error al generar el Excel");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Caja chica proyecto ${projectId}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return "Excel descargado exitosamente";
    };

    try {
      await toast.promise(exportPromise(), {
        loading: "Generando Excel...",
        success: (msg) => msg,
        error: (err) => err.message || "Error al generar el Excel",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Permission
      user={user}
      permission="cash.view"
      fallback={
        <ErrorMessage errorMessage="No tienes permiso para ver esta sección." />
      }
    >
      <Toaster position="top-center" />
      <div className="flex flex-col max-w-full w-full gap-6">
        <PageHeader
          title="Caja chica"
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Permission permission="finance.view">
                <SecondaryButton
                  icon={
                    exporting ? (
                      <CgSpinner className="animate-spin" />
                    ) : (
                      <FaFileExcel />
                    )
                  }
                  label={exporting ? "Exportando..." : "Exportar"}
                  onClick={handleExportExcel}
                  disabled={exporting}
                />
              </Permission>
              <AddButton
                label="Nuevo gasto"
                onClick={() => setShowRightPanel("new")}
              />
            </div>
          }
        />
        <Permission permission="finance.view">
          <section className="mt-4 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <PettyCashMetricCard
              title="Comidas"
              amount={mealsAmount}
              loading={mealsAmountLoading}
            />
            <PettyCashMetricCard
              title="Combustible"
              amount={fuelAmount}
              loading={fuelAmountLoading}
            />
            <PettyCashMetricCard
              title="Transporte"
              amount={transportAmount}
              loading={transportAmountLoading}
            />
            <PettyCashMetricCard
              title="Suministros"
              amount={suppliesAmount}
              loading={suppliesAmountLoading}
            />
            <PettyCashMetricCard
              title="Equipos de Seguridad"
              amount={safetyEquipmentAmount}
              loading={safetyEquipmentAmountLoading}
            />
            <PettyCashMetricCard
              title="Servicios"
              amount={servicesAmount}
              loading={servicesAmountLoading}
            />
            <PettyCashMetricCard
              title="Otros Gastos"
              amount={otherAmount}
              loading={otherAmountLoading}
            />
          </section>
        </Permission>

        <PettyCashTable
          projectId={projectId ? Number(projectId) : 0}
          reFetch={reFetch}
          onSee={handleSeeDetail}
          onDeleted={successAction}
        />

        {showRightPanel && (
          <div
            style={{ boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)" }}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center"
          >
            {showRightPanel === "new" && (
              <NewPettyCash
                projectId={projectId ? Number(projectId) : 0}
                successAction={successAction}
                closeAction={closeAction}
              />
            )}
            {showRightPanel === "detail" && selectedPettyCashId && (
              <PettyCash
                pettyCashId={selectedPettyCashId}
                successAction={successAction}
                closeAction={closeAction}
              />
            )}
          </div>
        )}
      </div>
    </Permission>
  );
}
