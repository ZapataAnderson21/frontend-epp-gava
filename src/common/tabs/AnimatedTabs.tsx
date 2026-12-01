import { motion } from "motion/react";
import type { ReactNode } from "react";

type TabValue = string | number;

export interface AnimatedTabOption<T extends TabValue> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface AnimatedTabsProps<T extends TabValue> {
  tabs: readonly AnimatedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}

export function AnimatedTabIndicator({ layoutId }: { layoutId: string }) {
  return (
    <motion.span
      layoutId={layoutId}
      className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-primary"
      initial={false}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      aria-hidden="true"
    />
  );
}

export default function AnimatedTabs<T extends TabValue>({
  tabs,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className = "",
}: AnimatedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex min-w-0 gap-6 overflow-x-auto border-b border-gray-300 ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;

        return (
          <button
            key={String(tab.value)}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={tab.disabled}
            onClick={() => onChange(tab.value)}
            className={`relative shrink-0 px-1 pb-2 text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? "font-semibold text-primary"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {tab.label}
            {active ? <AnimatedTabIndicator layoutId={layoutId} /> : null}
          </button>
        );
      })}
    </div>
  );
}
