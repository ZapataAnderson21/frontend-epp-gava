import { Outlet, useParams } from "react-router-dom";
import { useFetch } from "../../../../hooks";
import type { Project } from "../../../../data/types";
import { projectApi } from "../../../../data/apiUrl";
import { HeaderActions } from "./sections";
import { HeaderPanel, Panel } from "../../../../common/panel";
import { ErrorMessage } from "../../../../common/error";
import { NavbarProject } from "./outlet/PurchaseOrders/components";
import { StatusBadge } from "../../../../common/status";
import { getProjectStatusMetadata } from "../../projectStatusConfig";

export default function Project() {
  const { id: projectId } = useParams<{ id: string }>();

  const { data: project, loading, error } = useFetch<Project>( `${projectApi}${projectId}`, [projectId]);

  if (error) return <ErrorMessage errorMessage={error} />;

  const statusMetadata = getProjectStatusMetadata(project?.status ?? "");

  return (
    <Panel>

      <div className="w-full flex justify-end mb-4">
        {projectId && <HeaderActions />}
      </div>

      <HeaderPanel
        loading={loading}
        name={`${project ? project?.name : ""}`}
        titleAdornment={
          !loading && project?.status ? (
            <StatusBadge
              label={statusMetadata.label}
              variant={statusMetadata.variant}
            />
          ) : undefined
        }
      />

      <NavbarProject />

      <Outlet />
      
    </Panel>
  );
}
