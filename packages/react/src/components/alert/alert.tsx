"use client";

import type { ReactNode } from "react";
import { AlertCircleSolidIcon } from "../../icons/generated/alert-circle";
import { AlertTriangleSolidIcon } from "../../icons/generated/alert-triangle";
import { CheckCircleSolidIcon } from "../../icons/generated/check-circle";
import { InfoCircleSolidIcon } from "../../icons/generated/info-circle";
import { CloseButton } from "../buttons/close-button";
import type { IconComponent } from "../button/button";
import { cx } from "../../utils/cx";

/**
 * Alert: a message inside the page about the content around it (a callout
 * in documentation, "Your trial ends in 3 days", a failed save). Tones are
 * neutral, info, success, warning and danger; each has its own icon too, so
 * the meaning doesn't rest on colour.
 *
 * Static callouts need no role. One that appears in response to something
 * should be announced: `announce="polite"` for news, `"assertive"` for
 * errors that need attention now. For a transient confirmation, use Toast.
 */

export type AlertTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONE: Record<AlertTone, { box: string; accent: string; iconColor: string; icon: IconComponent }> = {
  // Same filled glyphs and `fg` icon colours as Toast and Notification; the title takes the `text` role.
  neutral: { box: "bg-sunken border-line", accent: "text-fg", iconColor: "text-icon-secondary", icon: InfoCircleSolidIcon },
  info: { box: "bg-status-info border-transparent", accent: "text-status-info-text", iconColor: "text-status-info-fg", icon: InfoCircleSolidIcon },
  success: { box: "bg-status-success border-transparent", accent: "text-status-success-text", iconColor: "text-status-success-fg", icon: CheckCircleSolidIcon },
  warning: { box: "bg-status-warning border-transparent", accent: "text-status-warning-text", iconColor: "text-status-warning-fg", icon: AlertTriangleSolidIcon },
  danger: { box: "bg-status-danger border-transparent", accent: "text-status-danger-text", iconColor: "text-status-danger-fg", icon: AlertCircleSolidIcon },
};

export interface AlertProps {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  /** Replace the tone's icon, or `null` for none. */
  icon?: IconComponent | null;
  /** Buttons or links under the message. */
  actions?: ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  announce?: "polite" | "assertive";
  className?: string;
}

export function Alert({ tone = "neutral", title, children, icon, actions, onDismiss, announce, className }: AlertProps) {
  const t = TONE[tone];
  const Icon = icon === null ? null : (icon ?? t.icon);
  return (
    <div
      role={announce === "assertive" ? "alert" : announce === "polite" ? "status" : undefined}
      className={cx("bui-alert relative flex gap-3 rounded-surface border p-4", t.box, className)}
    >
      {Icon && <Icon aria-hidden className={cx("mt-px size-5 shrink-0", t.iconColor)} />}
      <div className={cx("flex min-w-0 flex-1 flex-col gap-1", onDismiss && "pe-6")}>
        {title && <p className={cx("bui-alert-title text-body-md-strong", t.accent)}>{title}</p>}
        {children && <div className="bui-alert-body text-body-md text-pretty text-fg">{children}</div>}
        {actions && <div className="mt-2 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <CloseButton size="sm" aria-label="Dismiss" onClick={onDismiss} className="absolute end-3 top-3" />
      )}
    </div>
  );
}
