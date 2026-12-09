import { memo, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  AlertDialog,
  Button,
  Card,
  CardHeader,
  CardPanel,
  Chip,
  CodeBlock,
  Drawer,
  EmptyState,
  IconButton,
  ProgressBar,
  SearchField,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectItem,
  SideNavigation,
  Skeleton,
  cx,
  focusRingNative,
  toast,
  type SideNavItem,
  AutoSize,
} from "@agenticuix/react";
import { useGoogleAuth } from "./google-auth";
import { iconNamed, useChromeIcons } from "./icon-catalog";
import { FRAMEWORKS, NOTES, fileFor, snippet, type CodeInput, type Framework } from "./icon-code";
import { CORNERS, loadSources, sourceOf, svgString, useIconData, type Corner, type IconRecord, type Variant } from "./icon-data";
import { IconGuide, GUIDE_SECTIONS } from "./icon-guide";
import { FREE_ICONS, TONES, newIcons, remaining, takeIcons, useIconUsage, type IconTone } from "./icon-usage";
import { saveBlob, zip } from "./zip";
import { navigate } from "./navigate";

/* The icon library, laid out like the icon forge's own page: categories on the
   left, every icon in the middle, and on the right the chosen icon with its
   style, colour, format, size and stroke, ready to copy or download. Signed
   out, FREE_ICONS different icons can be taken; past that it asks you to sign in. */

const ANIMATED = "animated";
const CAT_ICON: Record<string, string> = {
  AI: "sparkle", Alerts: "bell", Appliances: "refrigerator", Arrows: "arrow-right", "Buildings & Home": "home", Charts: "bar-chart",
  Communication: "mail", Development: "code", Devices: "laptop", Editing: "edit", "Files & Folders": "file", Food: "coffee", General: "shapes",
  Maths: "divide", Media: "image", Medical: "stethoscope", Money: "dollar", Navigation: "map-pin", Security: "shield-check", Sports: "dumbbell",
  Time: "clock", Transport: "car", Users: "user", "Weather & Nature": "sun",
};
const SIZES = [16, 20, 24, 32, 48];
const STROKES = [1, 1.5, 2];
type Swatch = "ink" | "accent" | "custom";

/** What a download gives, in words: the file type each format saves. */
const FORMAT_LABEL: Record<Framework, string> = {
  SVG: "SVG file",
  React: "React component",
  "React Native": "React Native component",
  Vue: "Vue component",
  Svelte: "Svelte component",
  Angular: "Angular component",
  Astro: "Astro component",
  Flutter: "Flutter widget",
  Swift: "SVG for Swift",
};

export const catSlug = (c: string) => c.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const desktopQuery = "(min-width: 1024px)";
const subscribeMedia = (l: () => void) => {
  const m = window.matchMedia(desktopQuery);
  m.addEventListener("change", l);
  return () => m.removeEventListener("change", l);
};
const useDesktop = () => useSyncExternalStore(subscribeMedia, () => window.matchMedia(desktopQuery).matches, () => true);


async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function IconsPage({ view, slug }: { view: "library" | "guide"; slug: string }) {
  const { user, configured, signIn } = useGoogleAuth();
  const usage = useIconUsage();
  const desktop = useDesktop();
  const [corner, setCorner] = useState<Corner>("rounded");
  const [tone, setTone] = useState<IconTone>(usage.defaultTone);
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(1.5);
  const [swatch, setSwatch] = useState<Swatch>("ink");
  const [custom, setCustom] = useState("#e5484d");
  const [fw, setFw] = useState<Framework>("SVG");
  const [name, setName] = useState("mail");
  const [query, setQuery] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [ask, setAsk] = useState<{ need: number } | null>(null);
  useChromeIcons();
  const data = useIconData(corner);
  const { icons, names, ready } = data;
  useEffect(() => {
    loadSources().catch(() => undefined);
  }, []);

  const categories = useMemo(() => [...new Set(names.map((n) => icons[n]!.category))].sort(), [names, icons]);
  const category = slug === ANIMATED ? ANIMATED : (categories.find((c) => catSlug(c) === slug) ?? "");

  const q = query.trim().toLowerCase();
  const found = useMemo(
    () => names.filter((n) => !q || n.includes(q) || icons[n]!.tags.some((t) => t.includes(q)) || icons[n]!.category.toLowerCase().includes(q)),
    [names, icons, q],
  );
  const shown = useMemo(
    () => (category === ANIMATED ? [] : found.filter((n) => !category || icons[n]!.category === category)),
    [found, category, icons],
  );
  const counts = useMemo(() => {
    const per: Record<string, number> = {};
    for (const n of found) per[icons[n]!.category] = (per[icons[n]!.category] ?? 0) + 1;
    return per;
  }, [found, icons]);

  const color = swatch === "ink" ? "var(--ds-color-text-primary)" : swatch === "accent" ? "var(--ds-color-accent-600)" : custom;
  const record = icons[name];
  const variant = record?.[corner]?.[tone];
  const many = selecting && picked.length > 0;
  const targets = many ? picked : [name];
  const left = remaining(Boolean(user), usage);

  const input = (n: string): CodeInput | null => {
    const v = icons[n]?.[corner]?.[tone];
    if (!v) return null;
    return { name: n, variant: v, corner, tone, stroke };
  };
  const codeFor = (list: string[]) =>
    list
      .map(input)
      .filter((x): x is CodeInput => Boolean(x))
      .map((x) => snippet(fw, x))
      .join("\n\n");

  /** Runs `act` if the visitor may take these icons; otherwise asks them to sign in. */
  const take = (list: string[], kind: "svg" | "copy", act: () => void | Promise<void>) => {
    const ok = takeIcons(
      list.map((n) => ({ name: n, tone, kind, format: fw, corner })),
      user?.email,
    );
    if (!ok) {
      setAsk({ need: newIcons(list).length });
      return;
    }
    void act();
  };

  const copy = () =>
    take(targets, "copy", async () => {
      const ok = await copyText(codeFor(targets));
      if (ok) toast.success(targets.length === 1 ? `${fw === "SVG" ? "SVG" : `${fw} code`} copied` : `${targets.length} icons copied`);
      else toast.error("Copy didn't work here. Select the code and copy it instead.");
    });

  const download = () =>
    take(targets, "svg", () => {
      const files = targets.map(input).filter((x): x is CodeInput => Boolean(x)).map((x) => fileFor(fw, x));
      if (files.length === 1) {
        const [file, text] = files[0]!;
        saveBlob(new Blob([text], { type: file.endsWith(".svg") ? "image/svg+xml" : "text/plain" }), file);
        toast.success(`Saved ${file}`);
      } else {
        const file = `agentic-ds-icons-${files.length}.zip`;
        saveBlob(zip(files.map(([n, text]) => ({ name: n, text }))), file);
        toast.success(`Saved ${file}`);
      }
    });

  const quickCopy = (n: string) =>
    take([n], "copy", async () => {
      const x = input(n);
      if (!x) return;
      const ok = await copyText(snippet("SVG", x));
      if (ok) toast.success(`${n} copied as SVG`);
    });

  const choose = (n: string) => {
    if (selecting) setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
    setName(n);
    if (!desktop && !selecting) setInspectorOpen(true);
  };

  // Tiles keep their markup until what they show changes, so a click redraws two tiles, not 1,374.
  const tileHtml = useMemo(() => {
    const out = new Map<string, string>();
    if (!ready) return out;
    for (const n of shown) {
      const v = icons[n]![corner]![tone];
      out.set(n, svgString(v, size, stroke));
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, shown, corner, tone, size, stroke, data.version]);

  const gridTitle = (category === ANIMATED ? "Animated" : category || "All icons") + (q ? ` matching "${query.trim()}"` : "");
  const total = names.length;

  const navSections = useMemo(() => {
    const catIcon = (c: string) => iconNamed("stroke", CAT_ICON[c] ?? "circle");
    const items: SideNavItem[] = [
      { id: "", label: "All icons", href: "/icons", icon: iconNamed("stroke", "grid"), badge: found.length.toLocaleString("en") },
      // Animated icons aren't released yet; they come out ten at a time.
      { id: ANIMATED, label: "Animated", href: `/icons/${ANIMATED}`, icon: iconNamed("stroke", "sparkles", "sparkle"), badge: "Soon" },
      ...categories.map((c) => ({ id: catSlug(c), label: c, href: `/icons/${catSlug(c)}`, icon: catIcon(c), badge: counts[c] ?? 0 })),
    ];
    return [{ title: "Categories", items }];
  }, [categories, counts, found]);

  const guideSections = useMemo(
    () => [{ title: "Guidelines", items: GUIDE_SECTIONS.map((s) => ({ id: s.id, label: s.label, href: `/icons/guidelines/${s.id}`, icon: iconNamed("stroke", s.icon, "circle") })) }],
    [],
  );

  const viewSwitch = (
    <SegmentedControl
      aria-label="View"
      selectedKeys={[view]}
      onSelectionChange={(k) => {
        const v = [...k][0];
        if (v) navigate(v === "guide" ? "/icons/guidelines" : "/icons");
      }}
      className="grid w-full grid-cols-2"
    >
      <SegmentedControlItem id="library">Library</SegmentedControlItem>
      <SegmentedControlItem id="guide">Guidelines</SegmentedControlItem>
    </SegmentedControl>
  );

  const allowance = <Allowance signedIn={Boolean(user)} left={left} onSignIn={signIn} configured={configured} />;

  const inspector =
    ready && record && variant ? (
      <Inspector
        name={name}
        record={record}
        icons={icons}
        corner={corner}
        tone={tone}
        stroke={stroke}
        size={size}
        color={color}
        swatch={swatch}
        custom={custom}
        fw={fw}
        picked={many ? picked : null}
        code={codeFor(targets)}
        allowance={allowance}
        onCorner={setCorner}
        onTone={setTone}
        onStroke={setStroke}
        onSize={setSize}
        onSwatch={setSwatch}
        onCustom={(c) => {
          setCustom(c);
          setSwatch("custom");
        }}
        onFw={setFw}
        onCopy={copy}
        onDownload={download}
      />
    ) : (
      <InspectorSkeleton />
    );

  return (
    <div className="flex min-h-0 w-full flex-1 lg:h-[calc(100dvh-3.5rem-1px)] lg:flex-none">
      {/* Left: the set, the view and the categories. */}
      <aside aria-label="Icon categories" className="hidden w-64 shrink-0 flex-col border-e border-line lg:flex">
        <div className="flex flex-col gap-4 px-4 pt-5 pb-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-tile bg-tag-rose text-tag-rose-fg">
              <BrandMark />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-body-md-strong text-fg">Agentic DS Icons</span>
              <span className="truncate text-caption text-fg-tertiary tabular-nums">
                {total ? `${total.toLocaleString("en")} icons, ${(total * 16).toLocaleString("en")} variants` : "Loading…"}
              </span>
            </span>
          </div>
          {viewSwitch}
        </div>
        <div data-docs-scroll className="scrollbar-thin min-h-0 flex-1 overflow-y-auto ps-3.5 pe-3 pb-4">
          {view === "guide" ? (
            <SideNavigation aria-label="Guideline sections" sections={guideSections} currentId={slug || GUIDE_SECTIONS[0]!.id} />
          ) : names.length ? (
            <SideNavigation aria-label="Icon categories" sections={navSections} currentId={category === ANIMATED ? ANIMATED : category ? catSlug(category) : ""} />
          ) : (
            <div className="flex flex-col gap-2 px-2 pt-2">
              {Array.from({ length: 12 }, (_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          )}
        </div>
        {view === "library" && <div className="border-t border-line px-4 py-3">{allowance}</div>}
      </aside>

      {/* Middle: search and the grid, or the guidelines. */}
      <div data-icons-scroll className="scrollbar-thin flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
        {view === "guide" ? (
          <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
            <div className="lg:hidden">{viewSwitch}</div>
            {ready ? <IconGuide icons={icons} section={slug} /> : <InspectorSkeleton />}
          </div>
        ) : (
          <>
            <div className="sticky top-14 z-20 flex flex-col gap-2 border-b border-line bg-canvas/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:top-0">
              {/* Select sits beside the search so it stays in reach while the grid scrolls. */}
              <div className="flex items-center gap-2">
                <SearchField
                  aria-label="Search icons"
                  placeholder={`Search ${total ? total.toLocaleString("en") : "1,374"} icons by name or tag`}
                  value={query}
                  onChange={setQuery}
                  className="min-w-0 flex-1"
                />
                {/* The count, Clear and Select/Done ease their combined width,
                    so the search field shrinks and grows smoothly instead of
                    jumping when selection mode starts or the count changes. */}
                <AutoSize className="shrink-0" innerClassName="gap-2">
                  {category !== ANIMATED && selecting && (
                    <Chip variant="compact" color="neutral" className="shrink-0 animate-reveal tabular-nums">
                      {`${picked.length} selected`}
                    </Chip>
                  )}
                  {many && (
                    <Button variant="tertiary" className="shrink-0 animate-reveal" onPress={() => setPicked([])}>
                      Clear
                    </Button>
                  )}
                  {category !== ANIMATED && (
                    <Button
                      variant={selecting ? "primary" : "secondary"}
                      className="shrink-0"
                      onPress={() => {
                        setSelecting((s) => !s);
                        setPicked([]);
                      }}
                    >
                      {selecting ? "Done" : "Select"}
                    </Button>
                  )}
                </AutoSize>
              </div>
              <div className="flex gap-2 lg:hidden">
                <Select
                  aria-label="Category"
                  selectedKey={category === ANIMATED ? ANIMATED : category ? catSlug(category) : "all"}
                  onSelectionChange={(k) => {
                    const v = String(k);
                    navigate(v === "all" ? "/icons" : `/icons/${v}`);
                  }}
                  className="min-w-0 flex-1"
                >
                  <SelectItem id="all">All icons</SelectItem>
                  <SelectItem id={ANIMATED}>Animated</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} id={catSlug(c)}>
                      {c}
                    </SelectItem>
                  ))}
                </Select>
                <Button variant="secondary" onPress={() => navigate("/icons/guidelines")}>
                  Guidelines
                </Button>
              </div>
              <div className="lg:hidden">{allowance}</div>
            </div>

            <div className="flex flex-col gap-4 px-4 py-4 sm:px-6">
              <Card variant="framed">
                <CardHeader
                  title={
                    <span className="block truncate" title={gridTitle}>
                      {gridTitle}
                    </span>
                  }
                  action={
                    category !== ANIMATED ? (
                      <Chip variant="compact" color="neutral" className="tabular-nums">
                        {shown.length.toLocaleString("en")}
                      </Chip>
                    ) : undefined
                  }
                />
                <CardPanel className="p-2">
                  {data.failed && !ready ? (
                    <EmptyState
                      size="sm"
                      title="The icon data didn't load"
                      description="Check your connection and try again."
                      actions={
                        <Button size="sm" variant="secondary" onPress={data.retry}>
                          Try again
                        </Button>
                      }
                    />
                  ) : !ready ? (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1">
                      {Array.from({ length: 48 }, (_, i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                      ))}
                    </div>
                  ) : category === ANIMATED ? (
                    <AnimatedSoon icons={icons} />
                  ) : shown.length === 0 ? (
                    <EmptyState
                      size="sm"
                      title="No icon matches"
                      description="Try another word, or another category."
                    />
                  ) : (
                    <ul key={`${category}|${q}`} className="grid animate-reveal grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1">
                      {shown.map((n) => (
                        <IconTile
                          key={n}
                          name={n}
                          html={tileHtml.get(n) ?? ""}
                          color={color}
                          active={!selecting && n === name}
                          picked={selecting ? picked.includes(n) : null}
                          onChoose={choose}
                          onCopy={quickCopy}
                        />
                      ))}
                    </ul>
                  )}
                </CardPanel>
              </Card>
            </div>
          </>
        )}
      </div>

      {/* Right: the chosen icon. On phones it opens as a sheet. */}
      {view === "library" && desktop && (
        <aside aria-label="Selected icon" className="scrollbar-thin w-80 shrink-0 overflow-y-auto border-s border-line p-4 xl:w-[23rem]">
          {inspector}
        </aside>
      )}
      {view === "library" && !desktop && (
        <Drawer isOpen={inspectorOpen || many} onOpenChange={(o) => { setInspectorOpen(o); if (!o && many) setSelecting(false); }} placement="bottom" size="lg">
          <div className="scrollbar-thin flex max-h-full flex-col overflow-y-auto p-4">{inspector}</div>
        </Drawer>
      )}

      <AlertDialog
        isOpen={ask !== null}
        onOpenChange={(o) => !o && setAsk(null)}
        title="Sign in to take more icons"
        primaryActionLabel={configured ? "Sign in with Google" : "OK"}
        onPrimaryAction={() => (configured ? signIn() : undefined)}
      >
        {`Without an account you can take ${FREE_ICONS} different icons, and ${left === 0 ? "you've taken them" : `you have ${left} left, fewer than the ${ask?.need ?? 0} new ones here`}. Icons you've already taken stay free in any style or format. Sign in and there's no limit; your downloads show in My account.`}
        {!configured && " Sign-in isn't set up on this copy of the site yet."}
      </AlertDialog>
    </div>
  );
}

/* Animated icons come out ten at a time. Until then the Animated view shows one
   big teaser: the alarm clock, its hands turning and its bells ringing. */
const TEASER_CSS = `
.wd-soon .tz-hand,.wd-soon .tz-ear{transform-origin:12px 13px}
@media (prefers-reduced-motion:no-preference){
.wd-soon .tz-min{animation:tz-turn 2.4s var(--ds-motion-easing-glide) infinite}
.wd-soon .tz-hour{animation:tz-turn 4.8s var(--ds-motion-easing-glide) infinite}
.wd-soon .tz-ear{animation:tz-ring 2.4s var(--ds-motion-easing-glide) infinite}}
@keyframes tz-turn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes tz-ring{0%,55%,100%{transform:rotate(0)}62%{transform:rotate(12deg)}70%{transform:rotate(-10deg)}78%{transform:rotate(6deg)}86%{transform:rotate(-3deg)}}`;

function AnimatedSoon({ icons }: { icons: Record<string, IconRecord> }) {
  const svg = useMemo(() => {
    const v = icons.alarm?.rounded?.stroke;
    const d = v?.body.match(/^<path d="([^"]+)"\/>$/);
    const parts = d?.[1]!.split(/(?=M)/);
    const nums = parts?.[1]?.match(/-?\d*\.?\d+/g)?.map(Number);
    if (!v || !parts || parts.length < 4 || !nums || nums.length < 4) {
      const fallback = icons.sparkles?.rounded?.stroke;
      return fallback ? svgString(fallback, 144) : "";
    }
    const [face, , earL, earR] = parts;
    const a = Object.entries(v.attrs).map(([k, x]) => ` ${k}="${x}"`).join("");
    return `<svg viewBox="0 0 24 24" width="144" height="144" style="overflow:visible"${a}><path d="${face}"/><path class="tz-hand tz-hour" d="M12 13L${nums.at(-2)} ${nums.at(-1)}"/><path class="tz-hand tz-min" d="M${nums[0]} ${nums[1]}L12 13"/><path class="tz-ear" d="${earL}"/><path class="tz-ear" d="${earR}"/></svg>`;
  }, [icons]);
  return (
    <div className="wd-soon flex animate-reveal flex-col items-center justify-center gap-3 px-6 pt-16 pb-20 text-center text-fg">
      <style>{TEASER_CSS}</style>
      <span aria-hidden className="mb-2 flex size-36 items-center justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
      <Chip variant="compact" color="rose">
        Soon
      </Chip>
      <h2 className="text-title-sm-strong text-balance">Animated icons will be launching soon</h2>
      <p className="max-w-[40ch] text-body-sm text-pretty text-fg-secondary">We are releasing them in small batches, ten at a time.</p>
    </div>
  );
}

function BrandMark() {
  const Mark = iconNamed("solid", "sparkle");
  return <Mark size={18} />;
}

const IconTile = memo(function IconTile({
  name,
  html,
  color,
  active,
  picked,
  onChoose,
  onCopy,
}: {
  name: string;
  html: string;
  color: string;
  active: boolean;
  /** null outside Select mode. */
  picked: boolean | null;
  onChoose: (name: string) => void;
  onCopy: (name: string) => void;
}) {
  const CopyIcon = iconNamed("stroke", "copy");
  const on = active || picked === true;
  return (
    <li className="group/tile relative min-w-0 [contain-intrinsic-size:auto_6rem] [content-visibility:auto]">
      <button
        type="button"
        onClick={() => onChoose(name)}
        aria-pressed={picked ?? active}
        title={name.length > 13 ? name : undefined}
        className={cx(
          "flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-item px-1.5 pt-1 text-fg outline-none",
          "transition-[background-color,color,box-shadow] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
          on ? "bg-accent-600/10 ring-1 ring-accent-600/35 ring-inset" : "hover:bg-[color-mix(in_oklch,currentColor_5%,transparent)]",
          focusRingNative,
        )}
      >
        <span aria-hidden className="flex size-12 items-center justify-center [&>svg]:max-h-12 [&>svg]:max-w-12" style={{ color }} dangerouslySetInnerHTML={{ __html: html }} />
        <span className={cx("w-full truncate text-center text-caption", on ? "text-fg" : "text-fg-tertiary")}>{name}</span>
      </button>
      {picked !== null && (
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute start-2 top-2 flex size-4 items-center justify-center rounded-[5px] border transition-[background-color,border-color] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
            picked ? "border-accent-600 bg-accent-600 text-on-action" : "border-line-field bg-surface",
          )}
        >
          {picked && (
            <svg viewBox="0 0 16 16" className="size-3">
              <path fill="currentColor" d="M2.65 9.25Q2.65 7.55 4.35 7.55L6.5 9.7L12.5 3.74Q13.45 3.24 13.1 4.26L7.34 12.11Q6.5 13.1 5.65 12.25Z" />
            </svg>
          )}
        </span>
      )}
      {picked === null && (
        <IconButton
          variant="ghost"
          size="sm"
          icon={CopyIcon}
          aria-label={`Copy ${name} as SVG`}
          onClick={() => onCopy(name)}
          className="absolute end-1 top-1 opacity-0 transition-opacity duration-(--ds-motion-duration-base) ease-in-out group-hover/tile:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none max-lg:hidden"
        />
      )}
    </li>
  );
});

function Field({ label, value, children }: { label: string; value?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-caption-strong text-fg-secondary">
        {label}
        {value && <em className="truncate not-italic font-normal text-fg-tertiary">{value}</em>}
      </span>
      {children}
    </div>
  );
}

function Inspector({
  name,
  record,
  icons,
  corner,
  tone,
  stroke,
  size,
  color,
  swatch,
  custom,
  fw,
  picked,
  code,
  allowance,
  onCorner,
  onTone,
  onStroke,
  onSize,
  onSwatch,
  onCustom,
  onFw,
  onCopy,
  onDownload,
}: {
  name: string;
  record: IconRecord;
  icons: Record<string, IconRecord>;
  corner: Corner;
  tone: IconTone;
  stroke: number;
  size: number;
  color: string;
  swatch: Swatch;
  custom: string;
  fw: Framework;
  picked: string[] | null;
  code: string;
  allowance: ReactNode;
  onCorner: (c: Corner) => void;
  onTone: (t: IconTone) => void;
  onStroke: (s: number) => void;
  onSize: (s: number) => void;
  onSwatch: (s: Swatch) => void;
  onCustom: (c: string) => void;
  onFw: (f: Framework) => void;
  onCopy: () => void;
  onDownload: () => void;
}) {
  const variant = record[corner]![tone];
  const sourceText = sourceOf(name);
  const many = picked && picked.length > 0;

  const notes = [
    tone === "solid" && stroke !== 1.5 ? "Solid icons are baked at 1.5, so the stroke setting doesn't change them." : "",
    NOTES[fw] ?? "",
  ].filter(Boolean);
  const DownloadIcon = iconNamed("stroke", "download");
  const CopyIcon = iconNamed("stroke", "copy");

  return (
    <div className="flex flex-col gap-4">
      <Card variant="framed">
        <CardHeader
          title={
            <span className="block truncate" title={many ? picked.join(", ") : name}>
              {many ? `${picked.length} icons selected` : name}
            </span>
          }
          action={
            <Chip variant="compact" color={many ? "blue" : "rose"}>
              {many ? "Selection" : record.category}
            </Chip>
          }
        />
        <CardPanel className="flex flex-col gap-4 p-4">
          <div
            key={many ? "many" : name}
            className={cx("flex h-40 animate-reveal items-center justify-center rounded-tile bg-sunken", many && "flex-wrap content-center gap-2 px-4")}
            style={{ color }}
          >
            {many ? (
              <>
                {picked.slice(0, 11).map((n) => {
                  const v = icons[n]?.[corner]?.[tone];
                  return v ? <span key={n} aria-hidden className="flex size-9 items-center justify-center" dangerouslySetInnerHTML={{ __html: svgString(v, 28, stroke) }} /> : null;
                })}
                {picked.length > 11 && <b className="text-body-sm-strong text-fg-secondary">+{picked.length - 11}</b>}
              </>
            ) : (
              <span aria-hidden className="flex size-24 items-center justify-center" dangerouslySetInnerHTML={{ __html: svgString(variant, 96, stroke) }} />
            )}
          </div>

          <Field label="Variant" value={TONES.find((t) => t.id === tone)?.label}>
            <SegmentedControl aria-label="Variant" selectedKeys={[tone]} onSelectionChange={(k) => { const v = [...k][0]; if (v) onTone(v as IconTone); }} fill>
              {TONES.map((t) => {
                const v = record[corner]![t.id];
                return (
                  <SegmentedControlItem key={t.id} id={t.id} aria-label={t.label} className="h-11 text-fg">
                    <span aria-hidden className="flex size-6 items-center justify-center" dangerouslySetInnerHTML={{ __html: svgString(v, 24, stroke) }} />
                  </SegmentedControlItem>
                );
              })}
            </SegmentedControl>
          </Field>

          <Field label="Corners">
            <SegmentedControl aria-label="Corners" selectedKeys={[corner]} onSelectionChange={(k) => { const v = [...k][0]; if (v) onCorner(v as Corner); }} fill>
              {CORNERS.map((c) => (
                <SegmentedControlItem key={c.id} id={c.id} className="min-w-0 px-1 text-caption-strong">
                  {c.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Field>

          <Field label="Colour" value={swatch === "ink" ? "Ink" : swatch === "accent" ? "Cobalt" : undefined}>
            <div className="flex flex-wrap items-center gap-3 px-0.5 py-0.5">
              <span className="flex items-center gap-2" role="radiogroup" aria-label="Preset colours">
                {(
                  [
                    ["ink", "Ink", "var(--ds-color-text-primary)"],
                    ["accent", "Cobalt", "var(--ds-color-accent-600)"],
                  ] as const
                ).map(([id, label, css]) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={swatch === id}
                    aria-label={label}
                    title={label}
                    onClick={() => onSwatch(id)}
                    className={cx(
                      "size-7 cursor-pointer rounded-full ring-offset-2 ring-offset-surface transition-[box-shadow] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
                      swatch === id ? "ring-2 ring-accent-600" : "ring-1 ring-line hover:ring-line-field",
                      focusRingNative,
                    )}
                    style={{ background: css }}
                  />
                ))}
              </span>
              {/* Jitu: the custom colour uses the browser's standard picker, not a design-system control. */}
              <label className="flex cursor-pointer items-center gap-2 text-caption text-fg-secondary">
                <input
                  type="color"
                  value={custom}
                  onChange={(e) => onCustom(e.target.value)}
                  className={cx(
                    "size-7 cursor-pointer appearance-none overflow-hidden rounded-full border-0 bg-transparent p-0 ring-offset-2 ring-offset-surface transition-[box-shadow] duration-(--ds-motion-duration-base) ease-in-out motion-reduce:transition-none",
                    "[&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0",
                    swatch === "custom" ? "ring-2 ring-accent-600" : "ring-1 ring-line hover:ring-line-field",
                    focusRingNative,
                  )}
                />
                <span className={cx(swatch === "custom" ? "font-mono text-fg" : "")}>{swatch === "custom" ? custom.toUpperCase() : "Custom"}</span>
              </label>
            </div>
          </Field>

          <Field label="Download as" value={FORMAT_LABEL[fw]}>
            {/* Full names in an even grid of three, so every format reads at a glance and nothing spills out. */}
            <SegmentedControl aria-label="Download as" selectedKeys={[fw]} onSelectionChange={(k) => { const v = [...k][0]; if (v) onFw(v as Framework); }} className="grid w-full grid-cols-3">
              {FRAMEWORKS.map((f) => (
                <SegmentedControlItem key={f} id={f} className="min-w-0 px-1 text-caption-strong">
                  <span className="truncate" title={f}>{f}</span>
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Size">
              <Select aria-label="Size" selectedKey={String(size)} onSelectionChange={(k) => onSize(Number(k))}>
                {SIZES.map((s) => (
                  <SelectItem key={s} id={String(s)}>{`${s}px`}</SelectItem>
                ))}
              </Select>
            </Field>
            <Field label="Stroke">
              <Select aria-label="Stroke" selectedKey={String(stroke)} onSelectionChange={(k) => onStroke(Number(k))}>
                {STROKES.map((s) => (
                  <SelectItem key={s} id={String(s)}>{`${s}px`}</SelectItem>
                ))}
              </Select>
            </Field>
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="primary" leadingIcon={DownloadIcon} onPress={onDownload} className="w-full gap-1.5" aria-label={many && picked.length > 1 ? `Download ${picked.length} ${fw} files as a ZIP` : `Download ${name} as ${fw}`}>
              {many && picked.length > 1 ? `Download ${picked.length} icons (ZIP)` : `Download ${FORMAT_LABEL[fw]}`}
            </Button>
            <Button variant="secondary" leadingIcon={CopyIcon} onPress={onCopy} className="w-full gap-1.5">
              {fw === "SVG" ? "Copy SVG" : `Copy ${fw} code`}
            </Button>
          </div>
          {allowance}
          {notes.length > 0 && <p className="text-caption text-pretty text-fg-tertiary">{notes.join(" ")}</p>}
        </CardPanel>
      </Card>

      <CodeBlock code={code} title={many ? `${picked.length} icons, ${fw}` : `${name}, ${fw}`} isCopyable={false} className="[&_pre]:max-h-72" />
      {!many && <CodeBlock code={(sourceText ?? "Loading…").trim()} title={`How ${name} is drawn`} className="[&_pre]:max-h-72" />}
    </div>
  );
}

function InspectorSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

function Allowance({ signedIn, left, onSignIn, configured }: { signedIn: boolean; left: number; onSignIn: () => void; configured: boolean }) {
  if (signedIn)
    return (
      <p className="text-caption text-fg-secondary">
        Signed in: no download limit. Your downloads show in{" "}
        <a href="/account" className="text-fg underline underline-offset-2">
          My account
        </a>
        .
      </p>
    );
  const used = FREE_ICONS - left;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className={cx("text-caption tabular-nums", left === 0 ? "text-status-warning-text" : "text-fg-secondary")}>
          {left === 0 ? `You've taken your ${FREE_ICONS} free icons` : `${left} of ${FREE_ICONS} free icons left`}
        </span>
        {configured && (
          <Button size="xs" variant="tertiary" onPress={onSignIn} className="-me-2 shrink-0">
            Sign in
          </Button>
        )}
      </div>
      <ProgressBar aria-label="Free icons used" value={(used / FREE_ICONS) * 100} />
    </div>
  );
}
