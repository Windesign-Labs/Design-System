"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { GripIcon } from "../../icons/generated/grip";
import { SmoothHeight } from "../../motion/auto-size";
import { duration, layoutSpring } from "../../motion/tokens";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * ReorderList: a short list put in order by hand (priorities, a queue, the
 * columns of a table). Drag a row by its grip and the others make room as it
 * passes. From the keyboard, focus the grip and press ↑ or ↓, or Home and End
 * for the top and the bottom; each move is announced with its new place.
 *
 * Rows moving between columns are `KanbanBoard`.
 */

export interface ReorderListProps<T extends { id: string }> {
  "aria-label": string;
  items: T[];
  /** Fires with the new order on every move. */
  onChange: (items: T[]) => void;
  /** Fires once a row is dropped or stepped into place: the moment to save. */
  onChangeEnd?: (items: T[]) => void;
  /** The row's name, used by the grip and the announcements. */
  getLabel: (item: T) => string;
  children: (item: T, index: number) => ReactNode;
  /** Number the rows. */
  numbered?: boolean;
  isDisabled?: boolean;
  className?: string;
}

export function ReorderList<T extends { id: string }>({ items, onChange, onChangeEnd, getLabel, children, numbered = false, isDisabled, className, ...props }: ReorderListProps<T>) {
  const list = useRef<HTMLUListElement>(null);
  const latest = useRef(items);
  latest.current = items;
  const refocus = useRef<string | null>(null);
  const [status, setStatus] = useState("");

  // A moved node can lose focus as it changes place in the page.
  useEffect(() => {
    if (!refocus.current) return;
    list.current?.querySelector<HTMLElement>(`[data-grip="${CSS.escape(refocus.current)}"]`)?.focus();
    refocus.current = null;
  }, [items]);

  const move = (id: string, to: number) => {
    const from = latest.current.findIndex((item) => item.id === id);
    const target = Math.min(items.length - 1, Math.max(0, to));
    if (from < 0 || from === target) return;
    const next = [...latest.current];
    next.splice(target, 0, ...next.splice(from, 1));
    latest.current = next;
    refocus.current = id;
    onChange(next);
    onChangeEnd?.(next);
    setStatus(`${getLabel(next[target]!)} moved to ${target + 1} of ${next.length}`);
  };

  return (
    // A row that joins or leaves eases the height under the list.
    <SmoothHeight>
      <Reorder.Group
        ref={list}
        as="ul"
        axis="y"
        values={items.map((item) => item.id)}
        onReorder={(ids: string[]) => {
          const next = ids.map((id) => latest.current.find((item) => item.id === id)).filter((item): item is T => !!item);
          latest.current = next;
          onChange(next);
        }}
        aria-label={props["aria-label"]}
        className={cx("flex flex-col gap-1.5", className)}
      >
        {items.map((item, index) => (
          <Row
            key={item.id}
            id={item.id}
            label={getLabel(item)}
            index={index}
            numbered={numbered}
            isDisabled={isDisabled}
            onMove={move}
            onDrop={() => {
              const at = latest.current.findIndex((row) => row.id === item.id);
              setStatus(`${getLabel(item)} dropped at ${at + 1} of ${latest.current.length}`);
              onChangeEnd?.(latest.current);
            }}
          >
            {children(item, index)}
          </Row>
        ))}
      </Reorder.Group>
      <span role="status" className="sr-only">
        {status}
      </span>
    </SmoothHeight>
  );
}

interface RowProps {
  id: string;
  label: string;
  index: number;
  numbered: boolean;
  isDisabled?: boolean;
  onMove: (id: string, to: number) => void;
  onDrop: () => void;
  children: ReactNode;
}

function Row({ id, label, index, numbered, isDisabled, onMove, onDrop, children }: RowProps) {
  const controls = useDragControls();
  const reduce = useReducedMotion();
  const [dragging, setDragging] = useState(false);

  const onKeyDown = (event: KeyboardEvent) => {
    const to = event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : event.key === "Home" ? 0 : event.key === "End" ? Infinity : null;
    if (to === null || isDisabled) return;
    event.preventDefault();
    onMove(id, to);
  };

  return (
    <Reorder.Item
      as="li"
      value={id}
      dragListener={false}
      dragControls={controls}
      transition={reduce ? { duration: 0 } : layoutSpring}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => {
        setDragging(false);
        onDrop();
      }}
      data-dragging={dragging || undefined}
      whileDrag={reduce ? undefined : { scale: 1.01, transition: { duration: duration.moderate } }}
      className={cx(
        "relative flex items-center gap-2 rounded-control-md border border-line bg-surface py-2 ps-1.5 pe-3",
        "transition-[border-color,box-shadow] duration-(--ds-motion-duration-moderate) data-[dragging]:border-line-field-hover data-[dragging]:shadow-overlay",
      )}
    >
      {/* The span starts the drag before the button takes the press for itself; the button is there for the keyboard. */}
      <span className="flex touch-none" onPointerDownCapture={(event) => !isDisabled && controls.start(event)} onKeyDown={onKeyDown}>
        <AriaButton
          data-grip={id}
          isDisabled={isDisabled}
          aria-label={`Move ${label}, ${index + 1}`}
          className={cx(
            "relative flex size-6 cursor-grab items-center justify-center rounded-control-xs text-icon-tertiary before:absolute before:-inset-2 before:content-['']",
            "data-[hovered]:text-fg data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled",
            dragging && "cursor-grabbing text-fg",
            focusRing,
          )}
        >
          <GripIcon aria-hidden className="size-4" />
        </AriaButton>
      </span>
      {numbered && (
        <span aria-hidden className="w-5 shrink-0 text-center text-body-sm-strong text-fg-tertiary tabular-nums">
          {index + 1}
        </span>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </Reorder.Item>
  );
}
