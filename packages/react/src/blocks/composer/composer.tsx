"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ArrowUpIcon } from "../../icons/generated/arrow-up";
import { CloseIcon } from "../../icons/generated/close";
import { FolderIcon } from "../../icons/generated/folder";
import { FrameIcon } from "../../icons/generated/frame";
import { GitBranchIcon } from "../../icons/generated/git-branch";
import { ImageIcon } from "../../icons/generated/image";
import { MicIcon } from "../../icons/generated/mic";
import { PaperclipIcon } from "../../icons/generated/paperclip";
import { PlusIcon } from "../../icons/generated/plus";
import { StopSolidIcon } from "../../icons/generated/stop";
import { TargetIcon } from "../../icons/generated/target";
import { Button } from "../../components/button/button";
import { Menu, MenuItem, MenuSection, MenuTrigger, SubmenuTrigger } from "../../components/menu/menu";
import type { IconComponent } from "../../components/button/button";
import { ProgressCircle } from "../../components/progress-circle/progress-circle";
import { ToggleButton } from "../../components/toggle-button/toggle-button";
import { ChevronDownSmall } from "../../icons/chevrons";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { ComposerLoader } from "../composer-loader/composer-loader";
import { DEFAULT_COMPOSER_MODELS, type ComposerModel } from "./composer-panel";

/**
 * Composer: the one-line chat input, as used under a conversation. Attach
 * files from the + menu, pick a model, dictate, send. The text area grows
 * with the message; Enter sends and Shift+Enter starts a new line.
 *
 * While the agent works (`isWorking`), a light band travels round the rim,
 * send becomes stop, and the status line under the input (branch, project,
 * mode, context used) says so. Attached files sit as removable chips above
 * the text.
 */

export interface ComposerStatus {
  branch?: string;
  project?: string;
  /** e.g. "Ask before edits". */
  mode?: string;
  /** Share of the context window used, 0–1. */
  context?: number;
}

export interface ComposerMessage {
  text: string;
  model: string;
  files: File[];
  /** Frames attached from the canvas, by id (only when some are attached). */
  frames?: string[];
  /** The picked mode, when `modes` is given. */
  mode?: string;
  /** What the agent should work on, when `targets` is given. */
  target?: string;
}

/** A way of working: ask, edit, plan. */
export interface ComposerWorkMode {
  id: string;
  label: string;
  icon?: IconComponent;
  /** One line under the label in the menu. */
  description?: string;
}

/** Something the agent can work on: a page, a frame, the selection. */
export interface ComposerTarget {
  id: string;
  label: string;
}

export interface ComposerProps {
  onSubmit?: (message: ComposerMessage) => void;
  isWorking?: boolean;
  onStop?: () => void;
  models?: ComposerModel[];
  defaultModel?: string;
  placeholder?: string;
  /** The line under the input. Omit to hide it. */
  status?: ComposerStatus;
  /** Show the dictation toggle; called with the new listening state. */
  onVoiceChange?: (listening: boolean) => void;
  /** Names the text area. Default "Message". */
  label?: string;
  /** Modes to work in (e.g. Ask, Edit, Plan). Shows a mode menu under the text. */
  modes?: ComposerWorkMode[];
  defaultMode?: string;
  onModeChange?: (mode: string) => void;
  /** What the agent can work on. Shows a "Work on" menu under the text. */
  targets?: ComposerTarget[];
  defaultTarget?: string;
  /** Frames that can be attached from the canvas, listed in the + menu. */
  frames?: { id: string; label: string }[];
  className?: string;
}

const ICON_BUTTON = cx(
  "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-control-sm text-icon-secondary",
  "transition-colors duration-(--ds-motion-duration-base) data-[hovered]:bg-surface-hover data-[hovered]:text-fg data-[pressed]:bg-surface-pressed",
  focusRing,
);

export function Composer({
  onSubmit,
  isWorking = false,
  onStop,
  models = DEFAULT_COMPOSER_MODELS,
  defaultModel,
  placeholder = "Ask anything, or @ a file",
  status,
  onVoiceChange,
  label = "Message",
  modes,
  defaultMode,
  onModeChange,
  targets,
  defaultTarget,
  frames: frameOptions,
  className,
}: ComposerProps) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [model, setModel] = useState(defaultModel ?? models[0]?.id ?? "");
  const [listening, setListening] = useState(false);
  const [frames, setFrames] = useState<string[]>([]);
  const [mode, setMode] = useState(defaultMode ?? modes?.[0]?.id);
  const [target, setTarget] = useState(defaultTarget ?? targets?.[0]?.id);
  const modelLabel = models.find((m) => m.id === model)?.label ?? model;
  const modeItem = modes?.find((m) => m.id === mode);
  const targetItem = targets?.find((t) => t.id === target);
  const canSend = text.trim().length > 0 || files.length > 0 || frames.length > 0;
  const rich = Boolean(modes?.length || targets?.length);

  const send = (event?: FormEvent) => {
    event?.preventDefault();
    if (isWorking || !canSend) return;
    onSubmit?.({
      text: text.trim(),
      model,
      files,
      ...(frames.length ? { frames } : {}),
      ...(mode !== undefined ? { mode } : {}),
      ...(target !== undefined ? { target } : {}),
    });
    setText("");
    setFiles([]);
    setFrames([]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const plusMenu = (
    <>
      <MenuTrigger>
        <AriaButton aria-label="Add" className={ICON_BUTTON}>
          <PlusIcon aria-hidden className="size-5" />
        </AriaButton>
        <Menu
          placement="top start"
          onAction={(key) => {
            if (key === "files" || key === "image") fileRef.current?.click();
          }}
        >
          <MenuItem id="files" icon={PaperclipIcon} description="PDF, code, text">
            Upload files
          </MenuItem>
          <MenuItem id="image" icon={ImageIcon}>
            Add an image
          </MenuItem>
          <MenuItem id="project" icon={FolderIcon}>
            From this project
          </MenuItem>
          {frameOptions?.length ? (
            <SubmenuTrigger>
              <MenuItem id="frames" icon={FrameIcon}>
                Add a frame
              </MenuItem>
              <Menu onAction={(key) => setFrames((list) => (list.includes(String(key)) ? list : [...list, String(key)]))}>
                {frameOptions.map((f) => (
                  <MenuItem key={f.id} id={f.id} icon={FrameIcon}>
                    {f.label}
                  </MenuItem>
                ))}
              </Menu>
            </SubmenuTrigger>
          ) : null}
        </Menu>
      </MenuTrigger>
      <input
        ref={fileRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          const picked = [...(event.target.files ?? [])];
          setFiles((list) => [...list, ...picked]);
          event.target.value = "";
        }}
      />
    </>
  );
  const field = (
    <>
      <label htmlFor={`${id}-text`} className="sr-only">
        {label}
      </label>
      <textarea
        id={`${id}-text`}
        rows={1}
        value={text}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        className="field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none self-center bg-transparent px-1.5 py-2 text-body-md text-fg outline-none placeholder:text-fg-tertiary"
      />
    </>
  );
  const modelMenu = (
    <MenuTrigger>
      <AriaButton
        aria-label={`Model: ${modelLabel}`}
        className={cx(
          "flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-control-sm px-2.5 text-body-sm-strong text-fg-secondary",
          "transition-colors duration-(--ds-motion-duration-base) data-[hovered]:bg-surface-hover data-[hovered]:text-fg",
          focusRing,
        )}
      >
        <span className="max-w-28 truncate">{modelLabel}</span>
        <ChevronDownSmall aria-hidden className="size-4" />
      </AriaButton>
      <Menu placement="top end">
        <MenuSection title="Model" selectionMode="single" selectedKeys={[model]} onSelectionChange={(keys) => setModel(String([...keys][0] ?? model))}>
          {models.map((m) => (
            <MenuItem key={m.id} id={m.id}>
              {m.label}
            </MenuItem>
          ))}
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
  const actionButtons = (
    <>
      {onVoiceChange && (
        <ToggleButton
          aria-label={listening ? "Stop dictation" : "Dictate"}
          icon={MicIcon}
          isSelected={listening}
          onChange={(next) => {
            setListening(next);
            onVoiceChange(next);
          }}
          className="size-9 rounded-control-sm px-0 data-[selected]:bg-accent-600 data-[selected]:text-on-action data-[selected]:ring-0"
        />
      )}
      {isWorking ? (
        <Button
          type="button"
          iconOnly
          leadingIcon={StopSolidIcon}
          aria-label="Stop"
          variant="secondary"
          onPress={onStop}
          className="size-9 rounded-control-sm p-0"
        />
      ) : (
        <Button type="submit" iconOnly leadingIcon={ArrowUpIcon} aria-label="Send" isDisabled={!canSend} className="size-9 rounded-control-sm p-0" />
      )}
    </>
  );

  return (
    <form onSubmit={send} className={cx("flex w-full flex-col gap-2", className)}>
      <ComposerLoader active={isWorking} radius="var(--radius-panel)" surface={false} className="w-full">
        <div className="flex flex-col gap-1.5 rounded-panel border border-line-field bg-surface p-1.5 shadow-raised">
          {files.length + frames.length > 0 && (
            <ul aria-label="Attached files" className="flex flex-wrap gap-1.5 px-1.5 pt-1">
              {frames.map((fid) => {
                const name = frameOptions?.find((f) => f.id === fid)?.label ?? fid;
                return (
                  <li
                    key={`frame-${fid}`}
                    className="inline-flex h-7 max-w-56 animate-reveal items-center gap-1.5 rounded-chip border border-accent-600/30 bg-accent-600/8 ps-2 pe-0.5 text-caption-strong text-fg"
                  >
                    <FrameIcon aria-hidden className="size-3.5 shrink-0 text-accent-600" />
                    <span className="truncate" title={name}>
                      {name}
                    </span>
                    <AriaButton
                      aria-label={`Remove ${name}`}
                      onPress={() => setFrames((list) => list.filter((x) => x !== fid))}
                      className={cx(
                        "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-chip text-icon-secondary data-[hovered]:bg-muted data-[hovered]:text-fg",
                        focusRing,
                      )}
                    >
                      <CloseIcon aria-hidden className="size-3.5" />
                    </AriaButton>
                  </li>
                );
              })}
              {files.map((file, i) => (
                <li
                  key={`${file.name}-${i}`}
                  className="inline-flex h-7 max-w-56 items-center gap-1.5 rounded-chip border border-line bg-sunken ps-2 pe-0.5 text-caption-strong text-fg"
                >
                  <PaperclipIcon aria-hidden className="size-3.5 shrink-0 text-icon-secondary" />
                  <span className="truncate">{file.name}</span>
                  <AriaButton
                    aria-label={`Remove ${file.name}`}
                    onPress={() => setFiles((list) => list.filter((_, j) => j !== i))}
                    className={cx(
                      "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-chip text-icon-secondary data-[hovered]:bg-muted data-[hovered]:text-fg",
                      focusRing,
                    )}
                  >
                    <CloseIcon aria-hidden className="size-3.5" />
                  </AriaButton>
                </li>
              ))}
            </ul>
          )}
          {rich ? (
            <>
              <div className="flex items-end gap-1">
                {field}
                {actionButtons}
              </div>
              <div className="flex items-center gap-1">
                {plusMenu}
                {targets?.length ? (
                  <MenuTrigger>
                    <AriaButton
                      aria-label={`Work on: ${targetItem?.label ?? ""}`}
                      className={cx(
                        "flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-control-sm px-2 text-caption-strong text-fg-secondary max-sm:shrink-0",
                        "transition-colors duration-(--ds-motion-duration-base) data-[hovered]:bg-surface-hover data-[hovered]:text-fg",
                        focusRing,
                      )}
                    >
                      <TargetIcon aria-hidden className="size-4 shrink-0 text-icon-tertiary" />
                      <span key={target} className="max-w-36 animate-reveal truncate max-sm:hidden">
                        {targetItem?.label}
                      </span>
                      <ChevronDownSmall aria-hidden className="size-4 shrink-0 max-sm:hidden" />
                    </AriaButton>
                    <Menu placement="top start">
                      <MenuSection
                        title="Work on"
                        selectionMode="single"
                        selectedKeys={target ? [target] : []}
                        onSelectionChange={(keys) => setTarget(String([...keys][0] ?? target))}
                      >
                        {targets.map((t) => (
                          <MenuItem key={t.id} id={t.id}>
                            {t.label}
                          </MenuItem>
                        ))}
                      </MenuSection>
                    </Menu>
                  </MenuTrigger>
                ) : null}
                {modes?.length ? (
                  <MenuTrigger>
                    <AriaButton
                      aria-label={`Mode: ${modeItem?.label ?? ""}`}
                      className={cx(
                        "flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-control-sm px-2 text-caption-strong text-fg-secondary max-sm:shrink-0",
                        "transition-colors duration-(--ds-motion-duration-base) data-[hovered]:bg-surface-hover data-[hovered]:text-fg",
                        focusRing,
                      )}
                    >
                      {modeItem?.icon && <modeItem.icon aria-hidden className="size-4 shrink-0 text-accent-600" />}
                      <span key={mode} className="max-w-28 animate-reveal truncate max-sm:hidden">
                        {modeItem?.label}
                      </span>
                      <ChevronDownSmall aria-hidden className="size-4 shrink-0 max-sm:hidden" />
                    </AriaButton>
                    <Menu placement="top start">
                      <MenuSection
                        title="Mode"
                        selectionMode="single"
                        selectedKeys={mode ? [mode] : []}
                        onSelectionChange={(keys) => {
                          const v = String([...keys][0] ?? mode);
                          setMode(v);
                          onModeChange?.(v);
                        }}
                      >
                        {modes.map((m) => (
                          <MenuItem key={m.id} id={m.id} icon={m.icon} description={m.description}>
                            {m.label}
                          </MenuItem>
                        ))}
                      </MenuSection>
                    </Menu>
                  </MenuTrigger>
                ) : null}
                <span className="ms-auto" />
                {modelMenu}
              </div>
            </>
          ) : (
            <div className="flex items-end gap-1">
              {plusMenu}
              {field}
              {modelMenu}
              {actionButtons}
            </div>
          )}
        </div>
      </ComposerLoader>
      {status && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 font-mono text-caption text-fg-secondary">
          {status.branch && (
            <span className="inline-flex items-center gap-1">
              <GitBranchIcon aria-hidden className="size-3.5" />
              <span className="sr-only">Branch</span>
              {status.branch}
            </span>
          )}
          {status.project && (
            <span className="inline-flex items-center gap-1">
              <FolderIcon aria-hidden className="size-3.5" />
              <span className="sr-only">Project</span>
              {status.project}
            </span>
          )}
          {status.mode && <span className="rounded-chip border border-line px-1.5">{status.mode}</span>}
          <span aria-live="polite" className={cx(isWorking ? "text-accent-600" : "sr-only")}>
            {isWorking ? "Working…" : ""}
          </span>
          {status.context !== undefined && (
            <span className="ms-auto inline-flex items-center gap-1.5">
              <ProgressCircle
                aria-label="Context used"
                size="sm"
                value={Math.round(status.context * 100)}
                tone={status.context > 0.85 ? "accent" : "neutral"}
              />
              {Math.round(status.context * 100)}% context
            </span>
          )}
        </div>
      )}
    </form>
  );
}
