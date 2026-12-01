import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatedTabIndicator } from "../../../../../../../common/tabs";
import {
  moduleForPath,
  useAccess,
} from "../../../../../../../permissions/AccessProvider";

interface NavbarItemProjectProps {
  to: string;
  name: string;
}

export default function NavbarItemProject({
  to,
  name,
}: NavbarItemProjectProps) {
  const { id: projectId } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { can } = useAccess();

  const basePath = `/admin/projects/${projectId}`;
  const fullPath = to ? `${basePath}/${to}` : basePath;
  if (!can(`${moduleForPath(fullPath)}.view`)) return null;

  // Para "Resumen" (to=''), solo activo si la ruta es exactamente el basePath
  // Para otros, activo si la ruta incluye el segmento
  const isActive = to
    ? location.pathname.includes(`/${to}`)
    : location.pathname === basePath || location.pathname === `${basePath}/`;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => navigate(fullPath)}
      className={`relative shrink-0 px-2 pb-2 text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        isActive ? "font-semibold text-primary" : "text-gray-500 hover:text-gray-700"
      }`}
    >
      {name}
      {isActive ? (
        <AnimatedTabIndicator layoutId="project-navigation-tab-indicator" />
      ) : null}
    </button>
  );
}
