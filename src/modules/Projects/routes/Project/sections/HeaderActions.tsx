import { useNavigate } from "react-router-dom";
import { ReturnButton } from "../../../../../common/button";

export default function HeaderActions() {
  const navigate = useNavigate();

  return <ReturnButton onClick={() => navigate("/admin/projects")} />;
}
