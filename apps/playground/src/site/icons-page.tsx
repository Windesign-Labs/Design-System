import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ToggleButton } from "react-aria-components";
import { RiClipboardLine, RiCodeSSlashLine, RiDownload2Line, RiSearchLine, RiUserLine } from "@remixicon/react";
import * as DS from "@windesign-ds/react";
import {
  AlertDialog,
  Button,
  Chip,
  CloseButton,
  EmptyState,
  ProgressBar,
  SearchField,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectItem,
  cx,
  focusRingNative,
  toast,
} from "@windesign-ds/react";
import catalog from "../../../../packages/react/src/icons/names.json";
import { useGoogleAuth } from "./google-auth";
import { FREE_ICONS, TONES, remaining, takeIcons, useIconUsage, type IconTone } from "./icon-usage";
import { Page, PageHeader } from "./pages";
import { saveBlob, zip } from "./zip";

/* The Windesign icon set as a library: search, pick a style, click icons to
   collect them in the tray at the top, then download or copy them. Signed out,
   FREE_ICONS icons can be taken; past that the library asks you to sign in. */

type IconProps = { size?: number | string; className?: string };
interface IconMeta {
  name: string;
  component: string;
  category: string;
  tags: string[];
}

const ICONS = catalog as IconMeta[];
const CATEGORIES = [...new Set(ICONS.map((i) => i.category))].sort((a, b) => (a === "General" ? 1 : b === "General" ? -1 : a.localeCompare(b)));
const SUFFIX: Record<IconTone, string> = { stroke: "Icon", duotone: "DuotoneIcon", twotone: "TwotoneIcon", solid: "SolidIcon" };
const SIZES = [16, 20, 24, 32, 48];

const lib = DS as unknown as Record<string, ComponentType<IconProps> | undefined>;
export const iconComponent = (meta: Pick<IconMeta, "component">, tone: IconTone) =>
  lib[meta.component.replace(/Icon$/, "") + SUFFIX[tone]] ?? lib[meta.component];
export const findIcon = (name: string) => ICONS.find((i) => i.name === name);

function svgFor(meta: IconMeta, tone: IconTone, size: number) {
  const Icon = iconComponent(meta, tone);
  if (!Icon) return "";
  return renderToStaticMarkup(<Icon size={size} />).replace(' aria-hidden="true"', "");
}

const fileName = (meta: IconMeta, tone: IconTone) => `${meta.name}${tone === "stroke" ? "" : `-${tone}`}.svg`;

/** Reads a motion token, so the flight uses the system's easing and timing. */
const motionToken = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
};

export function IconsPage() {
  const { user, configured, signIn } = useGoogleAuth();
  const usage = useIconUsage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [tone, setTone] = useState<IconTone>(usage.defaultTone);
  const [size, setSize] = useState(24);
  const [picked, setPicked] = useState<string[]>([]);
  const [askSignIn, setAskSignIn] = useState(false);
  const deferred = useDeferredValue(query.trim().toLowerCase());

  const shown = useMemo(
    () =>
      ICONS.filter(
        (i) =>
          (category === "all" || i.category === category) &&
          (!deferred || i.name.includes(deferred) || i.tags.some((t) => t.includes(deferred)) || i.category.toLowerCase().includes(deferred)),
      ),
    [deferred, category],
  );
  const groups = useMemo(() => {
    if (deferred || category !== "all") return [{ title: null as string | null, items: shown }];
    return CATEGORIES.map((c) => ({ title: c, items: shown.filter((i) => i.category === c) })).filter((g) => g.items.length);
  }, [shown, deferred, category]);

  /* ── The flight: a clicked icon rises into the tray. ── */
  const from = useRef(new Map<string, DOMRect>());
  const tray = useRef<HTMLDivElement>(null);
  const before = useRef<string[]>([]);
  useLayoutEffect(() => {
    const added = picked.filter((n) => !before.current.includes(n));
    before.current = picked;
    if (!added.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const duration = parseFloat(motionToken("--ds-motion-duration-slow", "420")) || 420;
    const ease = motionToken("--ds-motion-easing-glide", "ease-out");
    for (const name of added) {
      const start = from.current.get(name);
      const el = tray.current?.querySelector<HTMLElement>(`[data-tray="${CSS.escape(name)}"]`);
      if (!start || !el) continue;
      const end = el.getBoundingClientRect();
      const dx = start.left + start.width / 2 - (end.left + end.width / 2);
      const dy = start.top + start.height / 2 - (end.top + end.height / 2);
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(1.6)`, opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: duration * 1.4, easing: ease },
      );
      from.current.delete(name);
    }
  }, [picked]);

  const toggle = (name: string, el: Element | null) => {
    setPicked((p) => {
      if (p.includes(name)) return p.filter((n) => n !== name);
      if (el) from.current.set(name, el.getBoundingClientRect());
      return [...p, name];
    });
  };

  const pickedMeta = picked.map(findIcon).filter(Boolean) as IconMeta[];
  const left = remaining(Boolean(user), usage);

  /** Runs `act` if the visitor may take these icons; otherwise asks them to sign in. */
  const take = (kind: "svg" | "copy", act: () => void | Promise<void>) => {
    const ok = takeIcons(
      pickedMeta.map((m) => ({ name: m.name, tone, kind })),
      user?.email,
    );
    if (!ok) {
      setAskSignIn(true);
      return;
    }
    void act();
  };

  const download = () =>
    take("svg", () => {
      if (pickedMeta.length === 1) {
        const m = pickedMeta[0]!;
        saveBlob(new Blob([svgFor(m, tone, size)], { type: "image/svg+xml" }), fileName(m, tone));
      } else {
        saveBlob(zip(pickedMeta.map((m) => ({ name: fileName(m, tone), text: svgFor(m, tone, size) }))), `windesign-icons-${pickedMeta.length}.zip`);
      }
      toast.success(pickedMeta.length === 1 ? `Downloaded ${fileName(pickedMeta[0]!, tone)}` : `Downloaded ${pickedMeta.length} icons`);
    });

  const copySvg = () =>
    take("copy", async () => {
      await navigator.clipboard.writeText(pickedMeta.map((m) => svgFor(m, tone, size)).join("\n"));
      toast.success(pickedMeta.length === 1 ? "SVG copied" : `${pickedMeta.length} SVGs copied`);
    });

  // The import line is just names, not artwork, so it never counts against the limit.
  const copyImport = async () => {
    const names = pickedMeta.map((m) => m.component.replace(/Icon$/, "") + SUFFIX[tone]);
    await navigator.clipboard.writeText(`import { ${names.join(", ")} } from "@windesign-ds/react";`);
    toast.success("Import copied");
  };

  const over = !user && pickedMeta.length > left;

  const filters = (
    <>
      <Select aria-label="Category" selectedKey={category} onSelectionChange={(k) => setCategory(String(k))} className="w-full sm:w-48">
        <SelectItem id="all">All categories</SelectItem>
        {CATEGORIES.map((c) => (
          <SelectItem key={c} id={c}>
            {c}
          </SelectItem>
        ))}
      </Select>
      <SegmentedControl
        aria-label="Style"
        selectedKeys={[tone]}
        onSelectionChange={(k) => {
          const v = [...k][0];
          if (v) setTone(v as IconTone);
        }}
        className="max-sm:w-full"
      >
        {TONES.map((t) => (
          <SegmentedControlItem key={t.id} id={t.id} className="max-sm:flex-1">
            {t.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <Select aria-label="Download size" selectedKey={String(size)} onSelectionChange={(k) => setSize(Number(k))} className="w-28">
        {SIZES.map((s) => (
          <SelectItem key={s} id={String(s)}>
            {`${s} px`}
          </SelectItem>
        ))}
      </Select>
    </>
  );

  return (
    <Page className="gap-8 py-8 sm:py-10">
      <PageHeader
        crumbs={[{ label: "Icons" }]}
        title={
          <span className="flex flex-wrap items-center gap-3">
            Icons
            <Chip variant="subtle" color="rose">
              {ICONS.length.toLocaleString()} icons · 4 styles
            </Chip>
          </span>
        }
        lead="The Windesign icon set, drawn on one 24 grid with squircle corners. Click icons to collect them in the tray, then download SVGs or copy them. Every icon is also a React component in @windesign-ds/react."
      />

      {/* On a phone the filters scroll away, so only the search and the tray stay pinned. */}
      <div className="flex flex-wrap items-center gap-2 sm:hidden">{filters}</div>

      {/* The toolbar and the tray stay under the header while the grid scrolls. */}
      <div className="sticky top-14 z-30 -mx-5 flex flex-col gap-3 border-b border-line bg-canvas/92 px-5 py-3 [backdrop-filter:var(--ds-effect-glass-panel)] sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            aria-label="Search icons"
            placeholder={`Search ${ICONS.length.toLocaleString()} icons…`}
            value={query}
            onChange={setQuery}
            className="min-w-0 flex-1 basis-56"
          />
          <div className="contents max-sm:hidden">{filters}</div>
        </div>

        <div
          ref={tray}
          aria-label="Picked icons"
          role="region"
          className={cx(
            "flex min-h-14 flex-wrap items-center gap-3 rounded-panel border px-3 py-2 transition-[background-color,border-color] duration-(--ds-motion-duration-base) motion-reduce:transition-none",
            picked.length ? "border-tag-rose-fg/30 bg-tag-rose/45" : "border-dashed border-line bg-transparent",
          )}
        >
          {picked.length === 0 ? (
            <p className="text-body-sm text-fg-secondary">Click any icon to pick it. Picked icons gather here.</p>
          ) : (
            <>
              <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                {pickedMeta.map((m) => {
                  const Icon = iconComponent(m, tone);
                  return (
                    <li key={m.name} data-tray={m.name} className="group/tray relative">
                      <span title={m.name} className="flex size-9 items-center justify-center rounded-item bg-surface text-fg shadow-raised">
                        {Icon && <Icon size={20} />}
                      </span>
                      <CloseButton
                        size="2xs"
                        aria-label={`Remove ${m.name}`}
                        onClick={() => setPicked((p) => p.filter((n) => n !== m.name))}
                        className="absolute -end-1.5 -top-1.5 rounded-full bg-surface opacity-0 shadow-raised transition-opacity duration-(--ds-motion-duration-fast) group-hover/tray:opacity-100 group-focus-within/tray:opacity-100 motion-reduce:transition-none max-sm:opacity-100"
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body-sm-strong tabular-nums text-fg">{picked.length} picked</span>
                <Button size="sm" variant="tertiary" onPress={() => setPicked([])}>
                  Clear
                </Button>
                <Button size="sm" variant="secondary" leadingIcon={RiCodeSSlashLine} onPress={copyImport}>
                  Copy import
                </Button>
                <Button size="sm" variant="secondary" leadingIcon={RiClipboardLine} onPress={copySvg}>
                  Copy SVG
                </Button>
                <Button size="sm" leadingIcon={RiDownload2Line} onPress={download}>
                  {picked.length === 1 ? "Download SVG" : `Download ${picked.length} (.zip)`}
                </Button>
              </div>
            </>
          )}
        </div>
        <Allowance
          picked={pickedMeta.length}
          signedIn={Boolean(user)}
          left={left}
          over={over}
          onSignIn={() => (configured ? signIn() : toast.show("Sign-in isn\u2019t set up on this copy of the site yet."))}
        />
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={RiSearchLine}
          variant="ruled"
          title="No icon matches"
          description={`Nothing is named or tagged “${query.trim()}”. Try a shorter word, like “file” or “arrow”.`}
          actions={
            <Button
              variant="secondary"
              size="sm"
              onPress={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Show all icons
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-10">
          {groups.map((g) => (
            <section
              key={g.title ?? "results"}
              aria-label={g.title ?? `${g.items.length} results`}
              className="flex flex-col gap-3 [contain-intrinsic-size:auto_640px] [content-visibility:auto]"
            >
              <h2 className="flex items-center gap-2 text-body-md-strong text-fg">
                {g.title ?? `${g.items.length} ${g.items.length === 1 ? "icon" : "icons"}`}
                {g.title && <span className="text-body-sm text-fg-tertiary tabular-nums">{g.items.length}</span>}
              </h2>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
                {g.items.map((m) => (
                  <IconCell key={m.name} meta={m} tone={tone} picked={picked.includes(m.name)} onToggle={toggle} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <AlertDialog
        isOpen={askSignIn}
        onOpenChange={setAskSignIn}
        title="Sign in to take more icons"
        primaryActionLabel={configured ? "Sign in with Google" : "OK"}
        onPrimaryAction={() => (configured ? signIn() : undefined)}
      >
        {`Without an account you can take ${FREE_ICONS} icons, and ${left === 0 ? "you've used them" : `you have ${left} left, fewer than the ${pickedMeta.length} picked`}. Sign in and there's no limit; your downloads show in My account.`}
        {!configured && " Sign-in isn't set up on this copy of the site yet."}
      </AlertDialog>
    </Page>
  );
}

function IconCell({ meta, tone, picked, onToggle }: { meta: IconMeta; tone: IconTone; picked: boolean; onToggle: (name: string, el: Element | null) => void }) {
  const Icon = iconComponent(meta, tone);
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <li>
      <ToggleButton
        isSelected={picked}
        onChange={() => onToggle(meta.name, ref.current)}
        aria-label={meta.name}
        className={cx(
          "group/cell flex w-full cursor-pointer flex-col items-center gap-2 rounded-item border px-2 pt-4 pb-2.5 text-fg outline-none",
          "transition-[background-color,border-color,color] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none",
          picked ? "border-tag-rose-fg/40 bg-tag-rose text-tag-rose-fg" : "border-transparent hover:bg-[color-mix(in_oklch,currentColor_5%,transparent)]",
          focusRingNative,
        )}
      >
        <span
          ref={ref}
          className="flex size-8 items-center justify-center transition-transform duration-(--ds-motion-duration-base) ease-out group-hover/cell:scale-110 motion-reduce:transition-none"
        >
          {Icon && <Icon size={24} />}
        </span>
        <span className={cx("w-full truncate text-center text-caption", picked ? "text-tag-rose-fg" : "text-fg-tertiary")} title={meta.name}>
          {meta.name}
        </span>
      </ToggleButton>
    </li>
  );
}

function Allowance({ signedIn, left, over, picked, onSignIn }: { signedIn: boolean; left: number; over: boolean; picked: number; onSignIn: () => void }) {
  if (signedIn)
    return (
      <p className="flex items-center gap-2 text-caption text-fg-secondary">
        <RiUserLine aria-hidden className="size-3.5" />
        Signed in: no download limit. Your downloads show in{" "}
        <a href="#/account" className="text-fg underline underline-offset-2">
          My account
        </a>
        .
      </p>
    );
  const used = FREE_ICONS - left;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <ProgressBar aria-label="Free icons used" value={(used / FREE_ICONS) * 100} className="w-32" />
      <p className={cx("text-caption tabular-nums", over || left === 0 ? "text-status-warning-text" : "text-fg-secondary")}>
        {left === 0
          ? `You've taken your ${FREE_ICONS} free icons.`
          : over
            ? `${picked} picked, ${left} free left: remove ${picked - left} or sign in.`
            : `${left} of ${FREE_ICONS} free icons left.`}{" "}
        <Button size="xs" variant="tertiary" onPress={onSignIn} className="-my-1">
          Sign in for unlimited
        </Button>
      </p>
    </div>
  );
}
