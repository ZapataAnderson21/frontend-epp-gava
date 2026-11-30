import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../common/list";
import { Panel } from "../../common/panel";
import { AddButton } from "../../common/button";
import QuotationTable from "./QuotationTable";
import Permission from "../../common/auth/Permission";

export default function Quotations() {
  const navigate = useNavigate();

  return (
    <Panel>
      <PageHeader
        title="Cotizaciones"
        action={
          <Permission permission="quotations.manage">
            <AddButton
              label="Nueva cotización"
              onClick={() => navigate("/admin/quotations/new")}
            />
          </Permission>
        }
      />

      <QuotationTable />
    </Panel>
  );
}
