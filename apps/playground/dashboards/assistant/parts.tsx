import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Card, CardPanel, IconButton, MenuIcon, SidebarLeftOpenIcon, Switch, cx, focusRingNative } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { APP, TILE } from "./data";
import type { Tone } from "./data";

/** A light wash of the text colour: shows on any surface, in light and dark. */
export const WASH = "bg-fg/4 opacity-0 transition-opacity duration-(--ds-motion-duration-moderate) ease-out motion-reduce:transition-none";
export const MOVE = "duration-(--ds-motion-duration-move) ease-glide motion-reduce:transition-none";

/** A soft tinted square that holds an icon. */
export function Tile({ icon: Icon, tone, size = "md", className }: { icon: IconComponent; tone: Tone; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "flex shrink-0 items-center justify-center",
        size === "sm" ? "size-7 rounded-control-xs" : size === "lg" ? "size-12 rounded-control-md" : "size-9 rounded-control-sm",
        TILE[tone],
        className,
      )}
    >
      <Icon className={size === "lg" ? "size-6" : size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

/** A page of the app: its title and actions on the canvas, then its content, in one centred column. */
export function PageBody({ title, description, actions, children, wide }: { title: string; description?: string; actions?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cx("mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8", wide ? "max-w-6xl" : "max-w-5xl")}>
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-title-lg-strong tracking-tight text-fg">{title}</h1>
          {description && <p className="text-body-md text-pretty text-fg-secondary">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

/** A framed card with its title in the shell and the content in the panel. */
export function Group({ title, description, action, children, className, panelClassName, footer, level = 2 }: { title?: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; panelClassName?: string; footer?: ReactNode; level?: 2 | 3 | 4 }) {
  const Heading = `h${level}` as const;
  return (
    <Card variant="framed" className={className}>
      {(title || action) && (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2">
          <div className="flex min-w-0 flex-col">
            {title && <Heading className="truncate text-body-md-strong text-fg" title={typeof title === "string" ? title : undefined}>{title}</Heading>}
            {description && <p className="text-body-sm text-pretty text-fg-secondary">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}
      <CardPanel className={panelClassName}>{children}</CardPanel>
      {footer && <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">{footer}</div>}
    </Card>
  );
}

/** One row inside a Group: what it is on the left, its control on the right. */
export function Row({ label, description, children, icon: Icon, stack }: { label: ReactNode; description?: ReactNode; children?: ReactNode; icon?: IconComponent; stack?: boolean }) {
  return (
    <div className={cx("flex gap-x-4 gap-y-2 px-4 py-3", stack ? "flex-col" : "flex-wrap items-center justify-between")}>
      <div className={cx("flex min-w-0 items-center gap-3", !stack && "flex-1 basis-40")}>
        {Icon && <Icon aria-hidden className="size-4 shrink-0 text-icon-secondary" />}
        <div className="flex min-w-0 flex-col">
          <span className="text-body-md text-fg">{label}</span>
          {description && <span className="text-body-sm text-pretty text-fg-secondary">{description}</span>}
        </div>
      </div>
      {children && <div className={cx("flex shrink-0 items-center gap-2", stack && "w-full")}>{children}</div>}
    </div>
  );
}

/** A row that is one big switch: press anywhere on it. */
export function SwitchRow({ label, description, icon: Icon, leading, isSelected, onChange }: { label: string; description?: ReactNode; icon?: IconComponent; leading?: ReactNode; isSelected: boolean; onChange: (value: boolean) => void }) {
  return (
    <Switch size="sm" isSelected={isSelected} onChange={onChange} className="flex w-full flex-row-reverse justify-between gap-4 px-4 py-3">
      <span className="flex items-center gap-3">
        {leading}
        {Icon && <Icon aria-hidden className="size-4 shrink-0 text-icon-secondary" />}
        <span className="flex flex-col">
          <span className="text-body-md text-fg">{label}</span>
          {description && <span className="text-body-sm text-pretty text-fg-secondary">{description}</span>}
        </span>
      </span>
    </Switch>
  );
}

/** The rows of a Group, ruled apart. */
export function Rows({ children }: { children: ReactNode }) {
  return <div className="flex flex-col divide-y divide-line">{children}</div>;
}

/* ── The app frame ───────────────────────────────────────────────────────── */

/** What a screen needs from the frame around it: a way to bring the sidebar back. */
export const Frame = createContext<{ openNav: () => void; showNav: () => void; navHidden: boolean }>({ openNav: () => {}, showNav: () => {}, navHidden: false });

/** True while the window is at least this wide. */
export function useWide(query: string) {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const on = () => setMatch(media.matches);
    on();
    media.addEventListener("change", on);
    return () => media.removeEventListener("change", on);
  }, [query]);
  return match;
}

// Nothing has been pressed yet on first load, so there is no lost focus to recover.
let touched = false;
const touch = () => { touched = true; };
window.addEventListener("keydown", touch, { once: true, capture: true });
window.addEventListener("pointerdown", touch, { once: true, capture: true });

/** A screen of the app: a slim bar with its name and actions, then the body. */
export function Screen({ title, meta, actions, children, scroll = true, heading = true }: { title: string; meta?: ReactNode; actions?: ReactNode; children: ReactNode; scroll?: boolean; heading?: boolean }) {
  const { openNav, showNav, navHidden } = useContext(Frame);
  const name = useRef<HTMLElement>(null);
  const Name = heading ? "h1" : "p";
  useEffect(() => {
    document.title = `${title}, ${APP}`;
    // When the control that brought you here is gone, start reading from the screen's name.
    const t = window.setTimeout(() => { if (touched && document.activeElement === document.body) name.current?.focus({ preventScroll: true }); }, 120);
    return () => window.clearTimeout(t);
  }, [title]);
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 animate-reveal flex-col">
      <header className="flex h-14 shrink-0 items-center border-b border-line px-3 sm:px-4">
        <span className="me-2 lg:hidden"><IconButton variant="ghost" size="sm" icon={MenuIcon} aria-label="Open menu" tooltip="Menu" onClick={openNav} /></span>
        <span data-show-nav inert={!navHidden} className={cx("hidden overflow-hidden transition-[width,opacity,margin] lg:flex", MOVE, navHidden ? "me-2 w-9 opacity-100" : "me-0 w-0 opacity-0")}>
          <IconButton variant="ghost" size="sm" icon={SidebarLeftOpenIcon} aria-label="Show sidebar" tooltip="Show sidebar" onClick={showNav} />
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2 ps-1">
          <Name ref={name as never} tabIndex={-1} className={cx("truncate rounded-xs text-body-md-strong text-fg", focusRingNative)} title={title}>{title}</Name>
          {meta}
        </div>
        {actions && <div className="ms-2 flex shrink-0 items-center gap-1.5">{actions}</div>}
      </header>
      {scroll ? <div className="min-h-0 flex-1 overflow-y-auto">{children}</div> : children}
    </div>
  );
}

/** A file, as a small tile with its name and a line about it. */
export function FileTile({ icon, tone, name, meta }: { icon: IconComponent; tone: Tone; name: string; meta: string }) {
  return (
    <span className="flex max-w-full min-w-0 items-center gap-2.5 rounded-control-md bg-surface py-1.5 ps-1.5 pe-3 ring ring-inset ring-line">
      <Tile icon={icon} tone={tone} size="sm" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body-sm-strong text-fg" title={name}>{name}</span>
        <span className="truncate text-caption text-fg-secondary" title={meta}>{meta}</span>
      </span>
    </span>
  );
}
