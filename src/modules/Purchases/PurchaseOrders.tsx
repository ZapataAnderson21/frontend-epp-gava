import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AddButton } from "../../common/button";
import { ErrorMessage } from "../../common/error";
import { PageHeader } from "../../common/list";
import { LoadingSkeletonTable } from "../../common/loading";
import { Panel } from "../../common/panel";
import { projectApi, supplierApi } from "../../data/apiUrl";
import type { Project, Supplier } from "../../data/types";
import { useFetch } from "../../hooks";
import { useAccess } from "../../permissions/AccessProvider";
import PurchaseOrderTable from "./PurchaseOrderTable";
import ProjectSelectionModal from "./ProjectSelectionModal";

export default function PurchaseOrders() {
  const navigate = useNavigate();
  const { can } = useAccess();
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const projects = useFetch<Project[]>(projectApi);
  const suppliers = useFetch<Supplier[]>(supplierApi);

  if (projects.loading || suppliers.loading) return <LoadingSkeletonTable />;
  if (projects.error) return <ErrorMessage errorMessage={projects.error} />;
  if (suppliers.error) return <ErrorMessage errorMessage={suppliers.error} />;

  return (
    <Panel>
      <PageHeader
        title="Órdenes de compra"
        action={
          can("orders.manage") ? (
            <AddButton
              label="Nueva orden de compra"
              onClick={() => setProjectModalOpen(true)}
            />
          ) : undefined
        }
      />
      <PurchaseOrderTable
        projects={projects.data ?? []}
        suppliers={suppliers.data ?? []}
      />
      <ProjectSelectionModal
        isOpen={projectModalOpen}
        projects={projects.data ?? []}
        onClose={() => setProjectModalOpen(false)}
        onConfirm={(projectId) => {
          setProjectModalOpen(false);
          navigate(`/admin/projects/${projectId}/purchase-orders/new`);
        }}
      />
    </Panel>
  );
}
