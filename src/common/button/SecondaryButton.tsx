import type { ReactNode } from "react";
import { Button } from "../../components";

interface SecondaryButtonProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  permission?: string;
}

export default function SecondaryButton({
  icon,
  label,
  onClick,
  disabled,
  permission,
}: SecondaryButtonProps) {
  return (
    <Button
      icon={icon}
      label={label}
      type="button"
      bgColor="#475569"
      bgHoverColor="#334155"
      onClick={onClick}
      disabled={disabled}
      permission={permission}
    />
  );
}
