import { Chip } from "@agenticuix/react";
import type { ChipVariant } from "@agenticuix/react";

/** Marks a Pro entry. Free entries carry no tag, so "Pro" is the only one people see. */
export function ProChip({ variant = "compact" }: { variant?: ChipVariant }) {
  return (
    <Chip variant={variant} color="blue">
      Pro
    </Chip>
  );
}
