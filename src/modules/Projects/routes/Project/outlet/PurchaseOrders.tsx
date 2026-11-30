import { Download, List as FaListUl } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Permission from "../../../../../common/auth/Permission";
import {
  AddButton,
  SecondaryButton,
} from "../../../../../common/button";
import { PageHeader } from "../../../../../common/list";
import { useCurrentUser } from "../../../../../hooks";
import { useAccess } from "../../../../../permissions/AccessProvider";
import { UnitValuesModal } from "./PurchaseOrders/components";
import PurchaseOrderTable, {
  type PurchaseOrderTableHandle,
} from "./PurchaseOrders/PurchaseOrderTable";

export default function PurchaseOrdersProject() {
  const { user } = useCurrentUser();
  const { can } = useAccess();
  const [isUnitValuesOpen, setIsUnitValuesOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const tableRef = useRef<PurchaseOrderTableHandle>(null);

  const { id: projectId } = useParams<{ id: string }>();

  const navigate = useNavigate();

  const navigateToNewPurchaseOrder = () => {
    navigate(`/admin/projects/${projectId}/purchase-orders/new`);
  };

  const handleExportPdf = async () => {
    if (!tableRef.current || exporting) return;
    setExporting(true);
    try {
      await tableRef.current.exportPdf();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col max-w-full w-full gap-6">
      <Permission user={user} permission="orders.view">
        <PageHeader
          title="Órdenes de compra"
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <SecondaryButton
                icon={<FaListUl />}
                label="Valores unitarios"
                onClick={() => setIsUnitValuesOpen(true)}
                permission="finance.view"
              />
              {can("finance.view") ? (
                <SecondaryButton
                  icon={<Download />}
                  label={exporting ? "Generando..." : "Exportar PDF"}
                  onClick={handleExportPdf}
                  disabled={exporting}
                  permission="orders.export"
                />
              ) : null}
              <Permission user={user} permission="orders.manage">
                <AddButton
                  label="Nueva orden de compra"
                  onClick={navigateToNewPurchaseOrder}
                />
              </Permission>
            </div>
          }
        />
      </Permission>

      <PurchaseOrderTable
        ref={tableRef}
        projectId={Number(projectId)}
      />
      <UnitValuesModal
        isOpen={isUnitValuesOpen}
        projectId={Number(projectId)}
        onClose={() => setIsUnitValuesOpen(false)}
      />
    </div>
  );
}
