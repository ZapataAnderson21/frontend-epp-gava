import { useNavigate } from "react-router-dom";
import Permission from "../../common/auth/Permission";
import AddButton from "../../common/button/AddButton";
import { PageHeader } from "../../common/list";
import { Panel } from "../../common/panel";
import { useCurrentUser } from "../../hooks";
import UserTable from "./UserTable";

export default function Users() {
  const { user } = useCurrentUser();
  const navigate = useNavigate();

  return (
    <Panel>
      <PageHeader
        title="Usuarios"
        action={
          <Permission user={user} permission="users.manage">
            <AddButton
              label="Añadir usuario"
              permission="users.assignRole"
              onClick={() => navigate("/admin/users/new")}
            />
          </Permission>
        }
      />

      <UserTable />
    </Panel>
  );
}
