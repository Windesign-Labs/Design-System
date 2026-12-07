"use client";

import { DropZone, FileTrigger, isFileDropItem } from "react-aria-components";
import { AlertCircleIcon } from "../../icons/generated/alert-circle";
import { CheckIcon } from "../../icons/generated/check";
import { CloseIcon } from "../../icons/generated/close";
import { CloudArrowUpIcon } from "../../icons/generated/cloud-arrow-up";
import { Button } from "../../components/button/button";
import { IconButton } from "../../components/buttons/icon-button";
import { ProgressCircle } from "../../components/progress-circle/progress-circle";
import { cx } from "../../utils/cx";
import { ATTACHMENT_KINDS, ComposerAttachments, attachmentKind, formatBytes, type AttachmentKind, type ComposerAttachment } from "./composer-attachments";

/**
 * AttachmentTray: files going to the agent, with a drop zone, a row per file
 * and the limits underneath.
 *
 * Each row has a kind badge in the kind's colour. While a file uploads, a
 * progress ring turns and a light wash fills the row from the start edge;
 * once it lands the row says what was found ("12 pages"). The line under the
 * list counts files and size against the limits.
 *
 * - `default`  drop zone above a list of rows
 * - `composer` the composer's chip row, a slim drop strip and the limit line
 * - `budget`   rows with each file's share of the context, and one stacked
 *              bar of the budget they use together
 */

export interface TrayFile extends ComposerAttachment {
  /** What reading the file found, e.g. "12 pages" or "3 sheets". */
  found?: string;
  /** Context tokens the file takes, for the budget variant. */
  tokens?: number;
}

export interface AttachmentTrayProps {
  files: TrayFile[];
  /** Files dropped or picked. Omit to hide the drop zone. */
  onAdd?: (files: File[]) => void;
  onRemove?: (id: string) => void;
  variant?: "default" | "composer" | "budget";
  /** Most files allowed. Default 10. */
  maxFiles?: number;
  /** Most bytes in all. Default 25 MB. */
  maxBytes?: number;
  /** Context budget in tokens, for the budget variant. */
  budget?: number;
  /** File types the picker offers, e.g. ["application/pdf", "image/*"]. */
  accept?: string[];
  className?: string;
}

const BAR: Record<AttachmentKind, string> = {
  document: "bg-chart-1",
  image: "bg-chart-2",
  code: "bg-chart-3",
  sheet: "bg-chart-4",
  presentation: "bg-chart-5",
  video: "bg-chart-5",
  other: "bg-fg-tertiary",
};

const fmtTokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

function Drop({ onAdd, accept, slim, full }: { onAdd: (files: File[]) => void; accept?: string[]; slim?: boolean; full?: boolean }) {
  return (
    <DropZone
      isDisabled={full}
      getDropOperation={() => (full ? "cancel" : "copy")}
      onDrop={async (e) => {
        const files = await Promise.all(e.items.filter(isFileDropItem).map((item) => item.getFile()));
        onAdd(files);
      }}
      className={({ isDropTarget, isFocusVisible }) =>
        cx(
          "flex items-center justify-center gap-3 rounded-item border border-dashed text-center",
          "transition-[background-color,border-color] duration-(--ds-motion-duration-fast) ease-in-out motion-reduce:transition-none",
          slim ? "flex-row px-3 py-2" : "flex-col px-4 py-6",
          isDropTarget ? "border-accent-600 bg-accent-600/8" : "border-line-field bg-transparent",
          isFocusVisible && "ring-2 ring-focus",
          full && "opacity-50",
        )
      }
    >
      {({ isDropTarget }) => (
        <>
          <span className={cx("grid shrink-0 place-items-center rounded-item bg-sunken text-icon-secondary transition-transform duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", slim ? "size-7" : "size-10", isDropTarget && "-translate-y-0.5 text-fg-accent")}>
            <CloudArrowUpIcon aria-hidden className={slim ? "size-4" : "size-5"} />
          </span>
          <span className={cx("flex min-w-0 items-center gap-1 text-body-sm text-fg-secondary", !slim && "flex-col")}>
            <span>{full ? "That's the limit" : isDropTarget ? "Drop to add" : "Drop files here or"}</span>
            {!full && !isDropTarget && (
              <FileTrigger allowsMultiple acceptedFileTypes={accept} onSelect={(list) => list && onAdd([...list])}>
                <Button size="xs" variant="tertiary">browse</Button>
              </FileTrigger>
            )}
          </span>
        </>
      )}
    </DropZone>
  );
}

function Row({ file, onRemove, budget }: { file: TrayFile; onRemove?: (id: string) => void; budget?: number }) {
  const kind = file.kind ?? attachmentKind(file.name);
  const { icon: Icon, tile } = ATTACHMENT_KINDS[kind];
  const uploading = file.progress !== undefined && !file.error;
  const pct = Math.round((file.progress ?? 0) * 100);
  const meta = file.error ? (
    <span className="flex items-center gap-1 text-status-danger-text"><AlertCircleIcon className="size-3.5" aria-hidden />{file.error}</span>
  ) : uploading ? (
    <span className="tabular-nums">{file.progress === 0 ? "Waiting" : `Uploading ${pct}%`}</span>
  ) : (
    <span key="done" className="flex animate-reveal items-center gap-1">
      <CheckIcon className="size-3.5 text-status-success-fg" aria-hidden />
      {file.found ?? "Ready"}
    </span>
  );
  return (
    <li className="relative isolate flex min-w-0 animate-reveal items-center gap-3 overflow-hidden rounded-item px-2.5 py-2">
      <span
        aria-hidden
        className={cx("absolute inset-y-0 start-0 -z-10 bg-accent-600/8 transition-[width,opacity] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none", uploading ? "opacity-100" : "opacity-0")}
        style={{ width: `${uploading ? pct : 100}%` }}
      />
      <span className={cx("grid size-9 shrink-0 place-items-center rounded-item", tile)}>
        <Icon aria-hidden className="size-4.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-sm-strong text-fg" title={file.name}>{file.name}</span>
        <span className="flex min-w-0 items-center gap-1.5 text-caption text-fg-tertiary">
          <span className="shrink-0 tabular-nums">{formatBytes(file.size)}</span>
          <span aria-hidden>·</span>
          <span className="min-w-0 truncate" aria-live="polite">{meta}</span>
        </span>
      </span>
      {budget && file.tokens != null && !uploading && (
        <span className="shrink-0 animate-reveal text-caption tabular-nums text-fg-secondary">{fmtTokens(file.tokens)}</span>
      )}
      {uploading && file.progress! > 0 && <ProgressCircle aria-label={`Uploading ${file.name}`} size="sm" tone="accent" value={pct} />}
      {onRemove && <IconButton variant="ghost" size="sm" icon={CloseIcon} aria-label={`Remove ${file.name}`} onClick={() => onRemove(file.id)} />}
    </li>
  );
}

// reuse-ok: a composite tray; its rows and drop zone are built from base components.
export function AttachmentTray({ files, onAdd, onRemove, variant = "default", maxFiles = 10, maxBytes = 25 * 1024 * 1024, budget = 200000, accept, className }: AttachmentTrayProps) {
  const bytes = files.reduce((a, f) => a + f.size, 0);
  const full = files.length >= maxFiles || bytes >= maxBytes;
  const used = files.reduce((a, f) => a + (f.progress === undefined ? f.tokens ?? 0 : 0), 0);
  const over = variant === "budget" && used > budget;
  const limit = (
    <p className={cx("flex flex-wrap items-center gap-x-2 text-caption tabular-nums", full ? "text-status-warning-text" : "text-fg-tertiary")}>
      <span>{files.length} of {maxFiles} files</span>
      <span aria-hidden>·</span>
      <span>{formatBytes(bytes)} of {formatBytes(maxBytes)}</span>
      {full && <span className="animate-reveal">· remove one to add more</span>}
    </p>
  );

  if (variant === "composer") {
    return (
      <div className={cx("flex min-w-0 flex-col gap-2 rounded-panel border border-line-field bg-surface p-2 shadow-raised", className)}>
        {files.length > 0 && <ComposerAttachments items={files} onRemove={onRemove} />}
        {onAdd && <Drop onAdd={onAdd} accept={accept} slim full={full} />}
        <div className="px-1">{limit}</div>
      </div>
    );
  }

  return (
    <div className={cx("flex min-w-0 flex-col gap-3", className)}>
      {onAdd && <Drop onAdd={onAdd} accept={accept} full={full} />}
      {variant === "budget" && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-caption">
            <span className="text-fg-secondary">Context budget</span>
            <span className={cx("tabular-nums", over ? "text-status-danger-text" : "text-fg-tertiary")}>
              <span key={used} className="animate-number-fade text-fg">{fmtTokens(used)}</span> of {fmtTokens(budget)} tokens
            </span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-sunken" role="img" aria-label={`${fmtTokens(used)} of ${fmtTokens(budget)} tokens used`}>
            {files.map((f) => (
              <span
                key={f.id}
                className={cx("h-full transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none [&+&]:border-s [&+&]:border-surface", BAR[f.kind ?? attachmentKind(f.name)])}
                style={{ width: `${f.progress === undefined ? Math.min(100, ((f.tokens ?? 0) / budget) * 100) : 0}%` }}
              />
            ))}
          </div>
          {over && <p role="status" className="animate-reveal text-caption text-status-danger-text">Over the budget: the agent will skim the largest files.</p>}
        </div>
      )}
      {/* Rows keep a gap, so an uploading row's wash never touches the next row. */}
      {files.length > 0 && (
        <ul aria-label="Attached files" className="-mx-1 flex flex-col gap-1.5">
          {files.map((f) => <Row key={f.id} file={f} onRemove={onRemove} budget={variant === "budget" ? budget : undefined} />)}
        </ul>
      )}
      {limit}
    </div>
  );
}
