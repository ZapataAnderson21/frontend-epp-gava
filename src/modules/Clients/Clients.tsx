import { useNavigate } from "react-router-dom";
import { AddButton } from "../../common/button";
import { PageHeader } from "../../common/list";
import { Panel } from "../../common/panel";
import ClientTable from "./ClientTable";

export default function Clients() {
  const navigate = useNavigate();

  return (
    <Panel>
      <PageHeader
        title="Clientes"
        action={
          <AddButton
            label="Añadir cliente"
            onClick={() => navigate("/admin/clients/new")}
          />
        }
      />

      <ClientTable />
    </Panel>
  );
}
