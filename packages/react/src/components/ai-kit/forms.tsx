"use client";
// Forms an agent helps fill, a search that asks it, a banner and a spend limit.
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircleIcon } from "../../icons/generated/alert-circle";
import { ArrowRightIcon } from "../../icons/generated/arrow-right";
import { AtIcon } from "../../icons/generated/at";
import { CheckIcon } from "../../icons/generated/check";
import { HistoryIcon } from "../../icons/generated/history";
import { SearchIcon } from "../../icons/generated/search";
import { SparklesIcon, SparklesSolidIcon } from "../../icons/generated/sparkles";
import { Button, type IconComponent } from "../button/button";
import { CloseButton } from "../buttons/close-button";
import { Input } from "../input/input";
import { Textarea } from "../textarea/textarea";
import { Select, SelectItem } from "../select/select";
import { NumberField } from "../number-field/number-field";
import { Switch } from "../switch/switch";
import { Spinner } from "../spinner/spinner";
import { easing } from "../../motion/tokens";
import { focusRing } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";
import { EASE_COLOR, Frame } from "./shared";

const reduced = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/* ---------------------------------------------------------------- BriefForm */

export interface BriefField {
  id: string;
  label: string;
  kind?: "text" | "textarea" | "select";
  /** Choices for a select field. */
  options?: string[];
  required?: boolean;
  placeholder?: string;
}

export interface BriefFormProps {
  fields: BriefField[];
  /** Returns the agent's draft, by field id. Shows "Draft with agent". */
  onDraft?: () => Record<string, string> | Promise<Record<string, string>>;
  onSubmit?: (values: Record<string, string>) => void;
  title?: string;
  /** The line on the confirmation that replaces the form. */
  confirmation?: string;
  className?: string;
}

/**
 * BriefForm: a form the agent can draft. "Draft with agent" types its answer
 * into each field in turn; a sparkle sits after every drafted label until
 * that field is edited, and a review line asks you to check them. Required
 * fields are checked on submit, and a confirmation replaces the form.
 */
export function BriefForm({ fields, onDraft, onSubmit, title = "Project brief", confirmation = "Brief sent. The agent will start on it now.", className }: BriefFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [drafted, setDrafted] = useState<Set<string>>(new Set());
  const [drafting, setDrafting] = useState(false);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const cancel = useRef(false);
  useEffect(() => () => { cancel.current = true; }, []);
  const missing = fields.filter((f) => f.required && !values[f.id]?.trim());
  const set = (id: string, v: string) => {
    setValues((s) => ({ ...s, [id]: v }));
    setDrafted((d) => { if (!d.has(id)) return d; const n = new Set(d); n.delete(id); return n; });
  };
  const draft = async () => {
    if (!onDraft) return;
    setDrafting(true);
    const out = await onDraft();
    for (const f of fields) {
      const text = out[f.id];
      if (text == null || cancel.current) continue;
      if (f.kind === "select" || reduced()) {
        setValues((s) => ({ ...s, [f.id]: text }));
      } else {
        // Type it in, a few characters at a time.
        for (let i = 1; i <= text.length && !cancel.current; i += Math.max(1, Math.ceil(text.length / 24))) {
          const part = text.slice(0, i);
          setValues((s) => ({ ...s, [f.id]: part }));
          await new Promise((r) => setTimeout(r, 18));
        }
        setValues((s) => ({ ...s, [f.id]: text }));
      }
      setDrafted((d) => new Set(d).add(f.id));
      await new Promise((r) => setTimeout(r, reduced() ? 0 : 120));
    }
    setDrafting(false);
  };
  const submit = () => {
    setTried(true);
    if (missing.length) return;
    setSent(true);
    onSubmit?.(values);
  };
  if (sent) {
    return (
      <Frame title={title} className={className} panelClassName="flex animate-reveal flex-col items-start gap-3 p-5">
        <span className="grid size-10 place-items-center rounded-full bg-status-success text-status-success-fg"><CheckIcon className="size-5" aria-hidden /></span>
        <p role="status" className="text-body-md-strong text-fg">{confirmation}</p>
        <dl className="flex w-full flex-col gap-1 text-body-sm">
          {fields.filter((f) => values[f.id]).map((f) => (
            <div key={f.id} className="flex min-w-0 gap-2"><dt className="w-28 shrink-0 text-fg-tertiary">{f.label}</dt><dd className="min-w-0 truncate text-fg" title={values[f.id]}>{values[f.id]}</dd></div>
          ))}
        </dl>
        <Button size="sm" variant="tertiary" onPress={() => setSent(false)}>Edit the brief</Button>
      </Frame>
    );
  }
  const label = (f: BriefField) => (
    <span className="inline-flex items-center gap-1">
      {f.label}
      {drafted.has(f.id) && <SparklesSolidIcon key="s" className="size-3.5 animate-reveal text-fg-accent" aria-label="drafted by the agent" />}
    </span>
  );
  return (
    <Frame
      title={title}
      meta="Fill it in, or let the agent draft it"
      className={className}
      panelClassName="flex flex-col gap-4 p-4"
      action={onDraft && (
        <Button size="sm" variant="secondary" leadingIcon={drafting ? undefined : SparklesIcon} isDisabled={drafting} onPress={draft}>
          {drafting ? <><Spinner size="sm" aria-hidden className="size-3.5" />Drafting</> : "Draft with agent"}
        </Button>
      )}
    >
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
        {fields.map((f) => {
          const invalid = tried && f.required && !values[f.id]?.trim();
          const hint = invalid ? `Add ${f.label.toLowerCase()}` : undefined;
          if (f.kind === "select") {
            return (
              <Select key={f.id} label={label(f)} isRequired={f.required} isOptional={!f.required} isInvalid={invalid} placeholder={f.placeholder ?? "Choose one"} selectedKey={values[f.id] ?? null} onSelectionChange={(k) => set(f.id, String(k))}>
                {(f.options ?? []).map((o) => <SelectItem key={o} id={o}>{o}</SelectItem>)}
              </Select>
            );
          }
          if (f.kind === "textarea") {
            return <Textarea key={f.id} label={label(f)} isRequired={f.required} isOptional={!f.required} isInvalid={invalid} hint={hint} rows={3} placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(v) => set(f.id, v)} />;
          }
          return <Input key={f.id} label={label(f)} isRequired={f.required} isOptional={!f.required} isInvalid={invalid} hint={hint} placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(v) => set(f.id, v)} />;
        })}
        {drafted.size > 0 && !drafting && (
          <p role="status" className="flex animate-reveal items-center gap-2 rounded-item bg-accent-600/8 px-3 py-2 text-body-sm text-fg-secondary">
            <SparklesSolidIcon className="size-4 shrink-0 text-fg-accent" aria-hidden />
            The agent drafted {drafted.size} {drafted.size === 1 ? "field" : "fields"}. Check them, then send.
          </p>
        )}
        {tried && missing.length > 0 && (
          <p role="alert" className="flex animate-reveal items-center gap-2 text-body-sm text-status-danger-text">
            <AlertCircleIcon className="size-4 shrink-0" aria-hidden />
            {missing.length} required {missing.length === 1 ? "field is" : "fields are"} empty.
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" size="sm" isDisabled={drafting}>Send brief</Button>
        </div>
      </form>
    </Frame>
  );
}

/* -------------------------------------------------------------- AgentSearch */

export interface SearchScope {
  id: string;
  label: string;
  icon?: IconComponent;
}

export interface SearchHit {
  id: string;
  title: string;
  meta?: string;
}

export interface SearchResults {
  groups: { title: string; items: SearchHit[] }[];
  /** A short answer from the agent, shown above the results. */
  answer?: string;
}

export interface AgentSearchProps {
  /** Sources that "@" lists; picking one adds a removable scope chip. */
  scopes?: SearchScope[];
  recents?: string[];
  search: (query: string, scopes: string[]) => SearchResults;
  onSelect?: (hit: SearchHit) => void;
  placeholder?: string;
  className?: string;
}

type Option = { id: string; kind: "recent" | "scope" | "hit"; label: string; meta?: string; icon?: IconComponent; hit?: SearchHit; scope?: SearchScope };

/**
 * AgentSearch: a search box that opens on recent searches, then shows the
 * agent's short answer above the results as you type. Typing "@" lists the
 * sources; picking one adds a scope chip in the field, removable with its
 * cross or Backspace. Arrow keys move through the list; Enter picks.
 */
export function AgentSearch({ scopes = [], recents = [], search, onSelect, placeholder = "Search, or @ a source", className }: AgentSearchProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [answered, setAnswered] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const at = /(?:^|\s)@(\w*)$/.exec(text);
  const query = text.trim();
  const results = useMemo(() => (query && !at ? search(query, chips) : null), [query, at, chips, search]);
  // The agent's answer arrives a beat after typing stops.
  useEffect(() => {
    if (!results?.answer) { setAnswered(""); return; }
    setAnswered("");
    const t = window.setTimeout(() => setAnswered(results.answer!), reduced() ? 0 : 450);
    return () => window.clearTimeout(t);
  }, [results]);
  const options: Option[] = at
    ? scopes.filter((s) => !chips.includes(s.id) && s.label.toLowerCase().includes(at[1]!.toLowerCase())).map((s) => ({ id: `s-${s.id}`, kind: "scope", label: s.label, icon: s.icon, scope: s }))
    : results
      ? results.groups.flatMap((g) => g.items.map((h) => ({ id: `h-${h.id}`, kind: "hit" as const, label: h.title, meta: h.meta, hit: h })))
      : recents.map((r) => ({ id: `r-${r}`, kind: "recent", label: r, icon: HistoryIcon }));
  useEffect(() => setActive(0), [text, chips.length]);
  const pick = (o: Option | undefined) => {
    if (!o) return;
    if (o.kind === "scope" && o.scope) {
      setChips((c) => [...c, o.scope!.id]);
      setText((t) => t.replace(/(?:^|\s)@\w*$/, (m) => (m.startsWith(" ") ? " " : "")));
    } else if (o.kind === "recent") {
      setText(o.label);
    } else if (o.hit) {
      onSelect?.(o.hit);
      setOpen(false);
    }
    input.current?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(options.length - 1, a + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (e.key === "Enter" && open) { e.preventDefault(); pick(options[active]); }
    if (e.key === "Escape") setOpen(false);
    if (e.key === "Backspace" && !text && chips.length) setChips((c) => c.slice(0, -1));
  };
  const listId = `${id}-list`;
  const groupTitle = (o: Option, i: number) => {
    if (!results || o.kind !== "hit") return null;
    let n = 0;
    for (const g of results.groups) {
      if (i === n) return g.title;
      n += g.items.length;
    }
    return null;
  };
  return (
    <div className={cx("relative w-full", className)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <div className={cx("flex min-h-10 flex-wrap items-center gap-1.5 rounded-control-md border border-line-field bg-surface px-3 py-1.5 shadow-raised", EASE_COLOR, "focus-within:ring-2 focus-within:ring-focus")}>
        <SearchIcon className="size-4.5 shrink-0 text-icon-tertiary" aria-hidden />
        {chips.map((c) => {
          const s = scopes.find((x) => x.id === c);
          const Icon = s?.icon ?? AtIcon;
          return (
            <span key={c} className="inline-flex h-6 animate-reveal items-center gap-1 rounded-chip bg-accent-600/10 ps-1.5 pe-0.5 text-caption-strong text-action-tertiary-fg">
              <Icon className="size-3.5" aria-hidden />
              {s?.label ?? c}
              <CloseButton size="2xs" aria-label={`Remove ${s?.label ?? c}`} onClick={() => setChips((x) => x.filter((y) => y !== c))} />
            </span>
          );
        })}
        {/* reuse-ok: a combobox input that shares its row with scope chips; Input can't hold them */}
        <input
          ref={input}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && options[active] ? `${id}-${options[active]!.id}` : undefined}
          aria-autocomplete="list"
          aria-label="Search"
          value={text}
          placeholder={chips.length ? "" : placeholder}
          onChange={(e) => { setText(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          className="min-w-24 flex-1 bg-transparent py-1 text-body-md text-fg outline-none placeholder:text-fg-tertiary"
        />
      </div>
      <div
        className={cx(
          "absolute inset-x-0 top-full z-20 mt-1.5 origin-top rounded-panel border border-line bg-surface p-1.5 shadow-overlay",
          "transition-[opacity,translate] duration-(--ds-motion-duration-base) ease-glide motion-reduce:transition-none",
          open && (options.length > 0 || answered || results) ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        {results && !at && (
          <div className="mb-1 flex min-h-12 items-start gap-2.5 rounded-item bg-accent-600/6 px-3 py-2.5" aria-live="polite">
            <SparklesSolidIcon className="mt-0.5 size-4 shrink-0 text-fg-accent" aria-hidden />
            {answered ? <p key={answered} className="animate-reveal text-body-sm text-fg">{answered}</p> : <span className="text-body-sm text-shimmer">Asking the agent…</span>}
          </div>
        )}
        {!results && !at && recents.length > 0 && <p className="px-2.5 pt-1 pb-1.5 text-caption-strong text-fg-tertiary">Recent</p>}
        {at && <p className="px-2.5 pt-1 pb-1.5 text-caption-strong text-fg-tertiary">Search in</p>}
        {/* reuse-ok: the popup list of the combobox above, mixing scopes, recents and grouped hits */}
        <ul id={listId} role="listbox" aria-label={at ? "Sources" : results ? "Results" : "Recent searches"} className="flex max-h-72 flex-col overflow-auto">
          {options.map((o, i) => {
            const Icon = o.icon;
            const head = groupTitle(o, i);
            return (
              <li key={o.id} role="presentation">
                {head && <p role="presentation" className="px-2.5 pt-2 pb-1 text-caption-strong text-fg-tertiary">{head}</p>}
                <div
                  id={`${id}-${o.id}`}
                  // reuse-ok: a listbox option driven by the combobox above
                  role="option"
                  aria-selected={i === active}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => pick(o)}
                  onPointerMove={() => setActive(i)}
                  className={cx("flex min-w-0 cursor-pointer items-center gap-2.5 rounded-item px-2.5 py-2 text-body-sm", EASE_COLOR, i === active ? "bg-accent-600/8 text-fg" : "text-fg-secondary")}
                >
                  {Icon ? <Icon className="size-4 shrink-0 text-icon-tertiary" aria-hidden /> : <ArrowRightIcon className="size-4 shrink-0 text-icon-tertiary" aria-hidden />}
                  <span className="min-w-0 flex-1 truncate" title={o.label}>{o.label}</span>
                  {o.meta && <span className="shrink-0 text-caption text-fg-tertiary">{o.meta}</span>}
                </div>
              </li>
            );
          })}
          {results && options.length === 0 && <li className="px-2.5 py-3 text-body-sm text-fg-tertiary">Nothing found{chips.length ? " in these sources" : ""}.</li>}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- Banner */

export type BannerTone = "accent" | "violet" | "green" | "warning";

export interface BannerProps {
  tone?: BannerTone;
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  action?: { label: string; onPress?: () => void };
  link?: { label: string; href: string };
  onDismiss?: () => void;
  className?: string;
}

const BANNER: Record<BannerTone, { bg: string; ink: string }> = {
  accent: { bg: "bg-accent-600/8", ink: "text-fg-accent" },
  violet: { bg: "bg-tag-purple", ink: "text-tag-purple-fg" },
  green: { bg: "bg-status-success", ink: "text-status-success-fg" },
  warning: { bg: "bg-status-warning", ink: "text-status-warning-fg" },
};

/**
 * Banner: an eyebrow, a title, a line of text, a primary action and a quiet
 * link, on a tint of its tone, with a line drawing that draws itself in.
 * Tones: accent, violet, green, warning.
 */
export function Banner({ tone = "accent", eyebrow, title, children, action, link, onDismiss, className }: BannerProps) {
  const still = useReducedMotion();
  const t = BANNER[tone];
  const draw = (delay: number) => ({ initial: { pathLength: still ? 1 : 0 }, animate: { pathLength: 1 }, transition: { duration: still ? 0 : 1.4, delay: still ? 0 : delay, ease: easing.glide as [number, number, number, number] } });
  return (
    <section aria-label={title} className={cx("relative isolate flex min-w-0 overflow-hidden rounded-panel border border-line", t.bg, className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5 sm:pe-2">
        {eyebrow && <p className={cx("text-caption-strong", t.ink)}>{eyebrow}</p>}
        <h3 className="text-title-sm-strong text-fg">{title}</h3>
        {children && <p className="max-w-prose text-body-sm text-fg-secondary">{children}</p>}
        {(action || link) && (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {action && <Button size="sm" onPress={action.onPress}>{action.label}</Button>}
            {link && (
              <a href={link.href} className={cx("relative inline-flex items-center gap-1 rounded-xs text-body-sm-strong text-fg-secondary before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] underline-offset-4 transition-colors duration-(--ds-motion-duration-fast) hover:text-fg hover:underline", focusRing)}>
                {link.label}<ArrowRightIcon className="size-4" aria-hidden />
              </a>
            )}
          </div>
        )}
      </div>
      <svg viewBox="0 0 200 140" aria-hidden className={cx("hidden w-52 shrink-0 self-stretch sm:block", t.ink)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M10 120 C 50 120, 50 60, 90 60 S 140 20, 190 24" {...draw(0)} />
        <motion.path d="M30 130 L 30 96 L 70 96 L 70 130" strokeOpacity={0.5} {...draw(0.3)} />
        <motion.circle cx={90} cy={60} r={7} {...draw(0.6)} />
        <motion.circle cx={150} cy={34} r={11} strokeOpacity={0.6} {...draw(0.8)} />
        <motion.path d="M140 34 L 147 41 L 161 27" {...draw(1.1)} />
      </svg>
      {onDismiss && <CloseButton size="sm" aria-label="Dismiss" onClick={onDismiss} className="absolute end-2 top-2" />}
    </section>
  );
}

/* --------------------------------------------------------------- SpendLimit */

export interface SpendLimitProps {
  /** Spent so far this month. */
  spent: number;
  /** The monthly cap. */
  cap: number;
  onCapChange?: (cap: number) => void;
  /** Day of the month today, and days in the month; the forecast follows the pace so far. */
  day: number;
  daysInMonth?: number;
  /** The highest cap the knob reaches. Default twice the forecast. */
  max?: number;
  /** Knob and field step. Default 10. */
  step?: number;
  pauseAtCap?: boolean;
  onPauseAtCapChange?: (on: boolean) => void;
  currency?: string;
  className?: string;
}

/**
 * SpendLimit: a monthly budget. The bar shows what is spent and, hatched,
 * the forecast to the month's end at the pace so far. Set the cap by typing
 * it in the head or dragging the knob on the bar (arrow keys step it). When
 * the forecast passes the cap it says on which day; "Pause runs at the cap"
 * is on by default.
 */
export function SpendLimit({ spent, cap, onCapChange, day, daysInMonth = 30, max, step = 10, pauseAtCap = true, onPauseAtCapChange, currency = "USD", className }: SpendLimitProps) {
  const fmt = useMemo(() => new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }), [currency]);
  const rate = spent / Math.max(1, day);
  const forecast = rate * daysInMonth;
  const top = max ?? Math.max(forecast, cap) * 1.6;
  const [ownCap, setOwnCap] = useState(cap);
  useEffect(() => setOwnCap(cap), [cap]);
  const [pause, setPause] = useState(pauseAtCap);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const setCap = (v: number) => {
    const n = Math.max(step, Math.min(top, Math.round(v / step) * step));
    setOwnCap(n);
    onCapChange?.(n);
  };
  const pct = (v: number) => `${Math.min(100, (v / top) * 100)}%`;
  const fromPointer = (x: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return;
    const rtl = getComputedStyle(track.current!).direction === "rtl";
    const f = Math.min(1, Math.max(0, (rtl ? r.right - x : x - r.left) / r.width));
    setCap(f * top);
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    fromPointer(e.clientX);
  };
  const over = forecast > ownCap;
  const passDay = over ? Math.max(day, Math.ceil(ownCap / Math.max(rate, 0.0001))) : null;
  return (
    <Frame
      title="Monthly limit"
      meta={<span className="tabular-nums">{fmt.format(spent)} spent · day {day} of {daysInMonth}</span>}
      className={className}
      panelClassName="flex flex-col gap-4 p-4"
      action={<NumberField aria-label="Monthly cap" size="sm" value={ownCap} step={step} minValue={step} maxValue={Math.round(top)} formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }} onChange={(v) => !Number.isNaN(v) && setCap(v)} className="w-36" />}
    >
      <div className="flex flex-col gap-2 pt-2">
        <div ref={track} className="relative h-3 touch-none rounded-full bg-sunken" onPointerDown={onDown} onPointerMove={(e) => dragging && fromPointer(e.clientX)} onPointerUp={() => setDragging(false)}>
          <span
            aria-hidden
            className="absolute inset-y-0 start-0 rounded-full transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none"
            style={{ width: pct(forecast), backgroundImage: `repeating-linear-gradient(135deg, color-mix(in oklch, ${over ? "var(--ds-color-status-danger-solid)" : "var(--ds-color-accent-600)"} 45%, transparent) 0 2px, transparent 2px 6px)` }}
          />
          <span aria-hidden className="absolute inset-y-0 start-0 rounded-full bg-accent-600 transition-[width] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none" style={{ width: pct(spent) }} />
          <div
            // reuse-ok: the cap knob sits on the spend bar itself; a Slider's own track would hide the forecast
            role="slider"
            tabIndex={0}
            aria-label="Monthly cap"
            aria-valuemin={step}
            aria-valuemax={Math.round(top)}
            aria-valuenow={ownCap}
            aria-valuetext={fmt.format(ownCap)}
            onKeyDown={(e) => {
              const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
              if (d) { e.preventDefault(); setCap(ownCap + d); }
            }}
            className={cx(
              "absolute top-1/2 z-10 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full bg-fg shadow-raised rtl:translate-x-1/2",
              !dragging && "transition-[inset-inline-start] duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none",
              "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2",
            )}
            style={{ insetInlineStart: pct(ownCap) }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-fg-tertiary">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent-600" aria-hidden />Spent {fmt.format(spent)}</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-xs" aria-hidden style={{ backgroundImage: `repeating-linear-gradient(135deg, color-mix(in oklch, ${over ? "var(--ds-color-status-danger-solid)" : "var(--ds-color-accent-600)"} 70%, transparent) 0 2px, transparent 2px 4px)` }} />Forecast <span key={Math.round(forecast)} className="animate-number-fade tabular-nums text-fg-secondary">{fmt.format(forecast)}</span></span>
          <span className="ms-auto flex items-center gap-1.5"><span className="h-3 w-1 rounded-full bg-fg" aria-hidden />Cap <span key={ownCap} className="animate-number-fade tabular-nums text-fg">{fmt.format(ownCap)}</span></span>
        </div>
      </div>
      {over && (
        <p role="status" className="flex animate-reveal items-start gap-2 rounded-item bg-status-warning px-3 py-2 text-body-sm text-fg">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-status-warning-fg" aria-hidden />
          <span>At this pace you will reach the cap on day {passDay}{pause ? ", and runs will pause there." : ". Runs will keep going past it."}</span>
        </p>
      )}
      <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="text-body-sm text-fg-secondary">Pause runs at the cap</span>
        <Switch aria-label="Pause runs at the cap" size="sm" isSelected={pause} onChange={(v) => { setPause(v); onPauseAtCapChange?.(v); }} />
      </div>
    </Frame>
  );
}

