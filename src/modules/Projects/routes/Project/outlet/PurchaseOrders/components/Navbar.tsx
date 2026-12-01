import Permission from "../../../../../../../common/auth/Permission";
import { useCurrentUser } from "../../../../../../../hooks";
import NavbarItemProject from "./NavbarItemProject";

export default function NavbarProject() {
  const { user } = useCurrentUser();

  return (
    <div
      role="tablist"
      aria-label="Secciones del proyecto"
      className="relative mb-6 flex min-h-12 w-full flex-row gap-4 overflow-auto text-nowrap"
    >
      <NavbarItemProject to="" name="Resumen" />

      <Permission user={user} permission="orders.view">
        <NavbarItemProject to="purchase-orders" name="Órdenes de Compra" />
      </Permission>

      <NavbarItemProject to="requests" name="Requerimientos" />
      <Permission user={user} permission="incomes.view">
        <NavbarItemProject to="incomes" name="Ingresos" />
      </Permission>

      <Permission user={user} permission="cash.view">
        <NavbarItemProject to="petty-cash" name="Caja Chica" />
      </Permission>

      <NavbarItemProject to="emergencies" name="Emergencias" />

      <Permission user={user} permission="payroll.view">
        <NavbarItemProject to="payrolls" name="Planillas / Asistencias" />
      </Permission>

      <NavbarItemProject to="progress" name="Avance" />

      <div className="w-full border-b border-gray-300 absolute bottom-0"></div>
    </div>
  );
}
