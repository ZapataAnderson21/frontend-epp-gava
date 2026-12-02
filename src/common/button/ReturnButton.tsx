import { ArrowLeft as FaArrowLeft } from "lucide-react";
import { Button } from "../../components";

interface ReturnButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export default function ReturnButton({ onClick, disabled }: ReturnButtonProps) {
  return (
    <Button
      icon={<FaArrowLeft />}
      label="Regresar"
      onClick={onClick}
      bgColor="#475569"
      bgHoverColor="#334155"
      type="button"
      disabled={disabled}
    />
  );
}
