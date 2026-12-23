"use client";

import { useMemo } from "react";
import { ThemeScope } from "../../foundations/theme";
import { cx } from "../../utils/cx";
import { encodeQr } from "./encode-qr";

/**
 * QrCode: a value a phone camera can read (a link, an authenticator address).
 * It is drawn here, so the value never leaves the page. Always dark on white,
 * in both themes, because many scanners can't read the reverse. Offer the
 * value as text beside it, for anyone who can't scan.
 */
export interface QrCodeProps {
  /** Up to 180 bytes. */
  value: string;
  /** What scanning it does: "Scan to add your account". */
  label: string;
  className?: string;
}

export function QrCode({ value, label, className }: QrCodeProps) {
  const { size, path } = useMemo(() => {
    const grid = encodeQr(value);
    return { size: grid.length, path: grid.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : []))).join("") };
  }, [value]);
  return (
    <ThemeScope theme="light" className={cx("size-44 rounded-surface border border-line bg-surface p-3", className)}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="size-full text-fg">
        <path d={path} fill="currentColor" />
      </svg>
    </ThemeScope>
  );
}
