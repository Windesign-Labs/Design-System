"use client";

import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { TextArea, TextField } from "react-aria-components";
import { ArrowUpIcon } from "../../icons/generated/arrow-up";
import { PaperclipIcon } from "../../icons/generated/paperclip";
import { StopSolidIcon } from "../../icons/generated/stop";
import { Button, type IconComponent } from "../../components/button/button";
import { IconButton } from "../../components/buttons/icon-button";
import { Select, SelectItem } from "../../components/select/select";
import { cx } from "../../utils/cx";

/**
 * Composer Panel: a two-row chat input. The top row is the message, growing
 * with its content; the bottom row holds attach, the permission mode the
 * agent works under, the model, and send. Enter sends, Shift+Enter adds a
 * line; while a reply is streaming, send turns into stop.
 */

export interface ComposerMode {
  id: string;
  label: string;
  icon?: IconComponent;
}

export interface ComposerModel {
  id: string;
  label: string;
}

export const DEFAULT_COMPOSER_MODES: ComposerMode[] = [
  { id: "ask", label: "Ask before changes" },
  { id: "auto", label: "Make changes" },
  { id: "plan", label: "Plan only" },
];

export const DEFAULT_COMPOSER_MODELS: ComposerModel[] = [
  { id: "balanced", label: "Balanced" },
  { id: "fast", label: "Fast" },
  { id: "deep", label: "Deep reasoning" },
];

export interface ComposerSubmit {
  text: string;
  mode: string;
  model: string;
}

export interface ComposerPanelProps {
  onSubmit?: (message: ComposerSubmit) => void;
  /** A reply is streaming: send becomes stop. */
  isBusy?: boolean;
  onStop?: () => void;
  /** Files picked with the attach button. Omit to hide the button. */
  onAttach?: (files: File[]) => void;
  /** Rendered above the message, e.g. `<ComposerAttachments>`. */
  attachments?: ReactNode;
  modes?: ComposerMode[];
  defaultMode?: string;
  models?: ComposerModel[];
  defaultModel?: string;
  placeholder?: string;
  className?: string;
}

export function ComposerPanel({
  onSubmit,
  isBusy = false,
  onStop,
  onAttach,
  attachments,
  modes = DEFAULT_COMPOSER_MODES,
  defaultMode,
  models = DEFAULT_COMPOSER_MODELS,
  defaultModel,
  placeholder = "Ask anything, or describe a change…",
  className,
}: ComposerPanelProps) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState(defaultMode ?? modes[0]?.id ?? "");
  const [model, setModel] = useState(defaultModel ?? models[0]?.id ?? "");
  const fileInput = useRef<HTMLInputElement>(null);
  const canSend = text.trim().length > 0 && !isBusy;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!canSend) return;
    onSubmit?.({ text: text.trim(), mode, model });
    setText("");
  };

  return (
    <form
      onSubmit={submit}
      className={cx(
        // The same shell as every text field: the soft field edge at rest, a
        // darker edge on hover and the 2px focus edge while you type, all
        // easing in and out rather than snapping.
        "flex w-full flex-col gap-1 rounded-panel bg-surface p-2 shadow-raised ring ring-inset ring-line-field",
        "transition-[box-shadow,background-color] duration-(--ds-motion-duration-moderate) ease-in-out motion-reduce:transition-none",
        "hover:not-has-[textarea:focus]:ring-line-field-hover has-[textarea:focus]:ring-emphasis has-[textarea:focus]:ring-focus",
        className,
      )}
    >
      {attachments}
      <TextField aria-label="Message" value={text} onChange={setText} className="flex">
        <TextArea
          rows={1}
          placeholder={placeholder}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          className="field-sizing-content max-h-48 min-h-12 w-full resize-none bg-transparent px-2.5 py-2 text-body-md text-fg caret-accent-500 outline-none placeholder:text-fg-tertiary"
        />
      </TextField>

      <div className="flex items-center gap-1.5">
        {onAttach && (
          <>
            <IconButton icon={PaperclipIcon} size="small" aria-label="Attach files" onClick={() => fileInput.current?.click()} />
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                const files = Array.from(event.currentTarget.files ?? []);
                if (files.length) onAttach(files);
                event.currentTarget.value = "";
              }}
            />
          </>
        )}
        <Select aria-label="Permission mode" size="sm" selectedKey={mode} onSelectionChange={(key) => key !== null && setMode(String(key))}>
          {modes.map((m) => (
            <SelectItem key={m.id} id={m.id} textValue={m.label}>
              {m.label}
            </SelectItem>
          ))}
        </Select>
        <div className="ms-auto flex items-center gap-1.5">
          <Select aria-label="Model" size="sm" selectedKey={model} onSelectionChange={(key) => key !== null && setModel(String(key))}>
            {models.map((m) => (
              <SelectItem key={m.id} id={m.id} textValue={m.label}>
                {m.label}
              </SelectItem>
            ))}
          </Select>
          {isBusy ? (
            <Button variant="secondary" size="sm" iconOnly leadingIcon={StopSolidIcon} aria-label="Stop" onPress={onStop} />
          ) : (
            <Button type="submit" size="sm" iconOnly leadingIcon={ArrowUpIcon} aria-label="Send" isDisabled={!canSend} />
          )}
        </div>
      </div>
    </form>
  );
}
