"use client";

import { useRef, useState } from "react";
import { DialogTrigger, ToggleButton as AriaToggleButton } from "react-aria-components";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FaceSmileIcon } from "../../icons/generated/face-smile";
import { useChipMotion } from "../../motion/chip-motion";
import { duration, easing } from "../../motion/tokens";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { Button } from "../button/button";
import { Popover } from "../popover/popover";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip";

/**
 * ReactionBar: emoji reactions under a message, a comment or a release note.
 * A press adds or takes back your own, the count rolls to its new number, and
 * the last button opens a small picker for one nobody has used yet. Hovering
 * a reaction says who left it.
 */

export interface Reaction {
  emoji: string;
  /** What the emoji means, for its accessible name: "Thumbs up". */
  label: string;
  count: number;
  /** You have left this one. */
  mine?: boolean;
  /** Names shown on hover. */
  people?: string[];
}

export interface ReactionBarProps {
  /** Names the group: "Reactions to Priya's comment". */
  "aria-label": string;
  reactions?: Reaction[];
  defaultReactions?: Reaction[];
  onChange?: (reactions: Reaction[], toggled: Reaction) => void;
  /** Emoji offered in the picker. */
  options?: { emoji: string; label: string }[];
  isDisabled?: boolean;
  className?: string;
}

export const REACTION_OPTIONS = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "🎉", label: "Celebrate" },
  { emoji: "❤️", label: "Love" },
  { emoji: "😂", label: "Funny" },
  { emoji: "🚀", label: "Ship it" },
  { emoji: "👀", label: "Looking" },
  { emoji: "🙏", label: "Thanks" },
  { emoji: "🤔", label: "Thinking" },
];

function RollingCount({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const before = useRef(value);
  const up = value >= before.current;
  before.current = value;
  const shift = reduce ? 0 : 10;
  return (
    <span className="relative inline-grid h-4 min-w-2 overflow-hidden text-center tabular-nums">
      <AnimatePresence initial={false} mode="sync">
        <motion.span
          key={value}
          className="col-start-1 row-start-1 leading-4"
          initial={{ y: up ? shift : -shift, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: up ? -shift : shift, opacity: 0 }}
          transition={{ duration: duration.moderate, ease: easing.enter }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const who = ({ people, count, mine }: Reaction) => {
  const names = [...(mine ? ["You"] : []), ...(people ?? [])];
  if (!names.length) return null;
  const rest = count - names.length;
  return rest > 0 ? `${names.join(", ")} and ${rest} more` : names.join(", ");
};

export function ReactionBar({ reactions: controlled, defaultReactions = [], onChange, options = REACTION_OPTIONS, isDisabled, className, ...props }: ReactionBarProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultReactions);
  const reactions = controlled ?? uncontrolled;
  const latest = useRef(reactions);
  latest.current = reactions;
  const row = useRef<HTMLDivElement>(null);
  const chips = useChipMotion();

  const commit = (next: Reaction[], toggled: Reaction) => {
    latest.current = next;
    setUncontrolled(next);
    onChange?.(next, toggled);
  };

  const toggle = (emoji: string, label: string) => {
    const now = latest.current.find((r) => r.emoji === emoji);
    if (!now) {
      const added = { emoji, label, count: 1, mine: true };
      commit([...latest.current, added], added);
      return;
    }
    const next = { ...now, mine: !now.mine, count: now.count + (now.mine ? -1 : 1) };
    const swap = () => commit(latest.current.map((r) => (r.emoji === emoji ? next : r)).filter((r) => r.count > 0), next);
    // The last one out: the chip shuts first, then it leaves the row.
    if (next.count === 0) void chips.exit(row.current, [emoji]).then(swap);
    else swap();
  };

  return (
    <div ref={row} role="group" aria-label={props["aria-label"]} className={cx("flex flex-wrap items-center gap-1", className)}>
      {reactions.map((reaction) => {
        const names = who(reaction);
        const chip = (
          <AriaToggleButton
            ref={chips.enter}
            data-key={reaction.emoji}
            isSelected={!!reaction.mine}
            isDisabled={isDisabled}
            onChange={() => toggle(reaction.emoji, reaction.label)}
            aria-label={`${reaction.label}, ${reaction.count}`}
            className={cx(
              "inline-flex h-control-xs shrink-0 cursor-pointer items-center gap-1 rounded-full border border-line-field bg-surface px-2 text-caption-strong whitespace-nowrap text-fg-secondary select-none press-motion pointer-coarse:h-control-sm",
              "data-[hovered]:border-line-field-hover data-[hovered]:text-fg",
              "data-[selected]:border-accent-600 data-[selected]:text-fg",
              "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
              focusRing,
            )}
          >
            <span aria-hidden>{reaction.emoji}</span>
            <RollingCount value={reaction.count} />
          </AriaToggleButton>
        );
        return names ? (
          <TooltipTrigger key={reaction.emoji}>
            {chip}
            <Tooltip>{names}</Tooltip>
          </TooltipTrigger>
        ) : (
          <span key={reaction.emoji} className="contents">
            {chip}
          </span>
        );
      })}
      <DialogTrigger>
        <Button variant="ghost" size="xs" iconOnly leadingIcon={FaceSmileIcon} aria-label="Add a reaction" isDisabled={isDisabled} />
        <Popover aria-label="Pick a reaction" placement="bottom start" showArrow={false}>
          {({ close }) => (
            <div className="-m-2 grid grid-cols-4 gap-0.5">
              {options.map((option) => (
                <Button
                  key={option.emoji}
                  variant="ghost"
                  size="sm"
                  aria-label={option.label}
                  className="size-control-md p-0 text-title-sm-strong"
                  onPress={() => {
                    close();
                    if (!latest.current.find((r) => r.emoji === option.emoji)?.mine) toggle(option.emoji, option.label);
                  }}
                >
                  {option.emoji}
                </Button>
              ))}
            </div>
          )}
        </Popover>
      </DialogTrigger>
    </div>
  );
}
