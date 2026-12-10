import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link as AriaLink } from "react-aria-components";
import { ArrowUpRightIcon, buttonStyles, Card, CardPanel, Carousel, CarouselItem, Chip, cx, Skeleton, StatusDot, useTheme } from "@agenticuix/react";
import { findEntry } from "../showcase/catalog";

/**
 * The screens built with the system, one at a time in a carousel that runs
 * the full width of the screen: the current one sits in the middle and its
 * neighbours carry on to the screen's edges. Each slide is a framed card: the
 * name row in the shell, the screen in the panel. Two kinds of slide:
 *
 * - A sample dashboard, the real page, live: on a wide screen, once the slide
 *   is in view, it loads in an iframe (/dashboards/<slug>.html?embed=1) and
 *   follows the site's theme. Until it has loaded, and on phones, the
 *   screenshots stand in (both themes stacked, cross-fading on a theme change, M6).
 * - A template from the catalog (Pro), rendered in place once it is in view.
 *
 * Both are drawn at 1280 by 720 and scaled to fit the panel. Slides are sized
 * so a whole one fits the window: 16:9, wider than the page column when the
 * window allows, never taller than the window leaves room for.
 */

type Screen = { slug: string; name: string; kind: string; tags: string[]; template?: boolean };

const SCREENS: Screen[] = [
  { slug: "assistant", name: "Mica", kind: "AI assistant workspace", tags: ["Chat", "Search palette", "Settings"] },
  { slug: "workspace", name: "Cedar", kind: "Team workspace home", tags: ["Charts", "Activity heatmap", "Data table"] },
  { slug: "admin", name: "Fennel", kind: "Admin template, 42 pages", tags: ["Dashboard", "Forms and tables", "Components"] },
  { slug: "wallet", name: "Orbit", kind: "Crypto wallet", tags: ["Area chart", "Coin tiles", "Dialogs"] },
  { slug: "analytics-home", name: "Lumen", kind: "Product analytics home", tags: ["Charts", "World map", "Side navigation"] },
  { slug: "finance", name: "Sprout", kind: "Personal finance", tags: ["Stacked bars", "Goals", "KPI tiles"] },
  { slug: "dental", name: "Pearl", kind: "Dental clinic", tags: ["Patient queue", "Calendar", "AI calls"] },
  { slug: "users", name: "Atrium", kind: "User management", tags: ["Data table", "Filters", "Roles"] },
  { slug: "ai-chat", name: "AI chat", kind: "Template", tags: ["Composer", "Agent thinking"], template: true },
  { slug: "multi-agent-chat", name: "Multi-agent chat", kind: "Template", tags: ["Agent roster", "Task list"], template: true },
  { slug: "project-board", name: "Project board", kind: "Template", tags: ["Kanban", "Drag and drop"], template: true },
  { slug: "calendar-template", name: "Calendar", kind: "Template", tags: ["Week view", "Events"], template: true },
];

/** The size a screen is drawn at before it is scaled into the panel. */
const FRAME_W = 1280;
const FRAME_H = 720;

const FADE = "transition-opacity duration-(--ds-motion-duration-slow) ease-out motion-reduce:transition-none";

const pageUrl = (slug: string) => `/dashboards/${slug}.html`;

/** True once the element has been mostly in view (on a wide screen only, unless `anyWidth`); it stays true. */
function useLiveWhenSeen<T extends HTMLElement>(anyWidth = false) {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || live) return;
    const wide = window.matchMedia("(min-width: 48rem)");
    let io: IntersectionObserver | null = null;
    const watch = () => {
      io?.disconnect();
      io = null;
      if (!anyWidth && !wide.matches) return;
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.intersectionRatio >= 0.6)) setLive(true);
        },
        { threshold: [0.6] },
      );
      io.observe(el);
    };
    watch();
    wide.addEventListener("change", watch);
    return () => {
      io?.disconnect();
      wide.removeEventListener("change", watch);
    };
  }, [live, anyWidth]);
  return [ref, live] as const;
}

/** Scale that fits a FRAME_W-wide screen into the element's width. */
function useFitScale<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / FRAME_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, scale] as const;
}

/** A sample dashboard, the real page, in an iframe that follows the site's theme. */
function LiveFrame({ d }: { d: Screen }) {
  const { resolvedTheme } = useTheme();
  const frame = useRef<HTMLIFrameElement>(null);
  const [box, scale] = useFitScale<HTMLDivElement>();
  const [loaded, setLoaded] = useState(false);
  // The theme the page opens with; later changes are sent as messages, so the page never reloads.
  const [startTheme] = useState(resolvedTheme);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "agenticds:theme", theme: resolvedTheme }, window.location.origin);
  }, [resolvedTheme, loaded]);

  return (
    <div ref={box} className={cx("absolute inset-0 overflow-hidden", FADE, loaded && scale > 0 ? "opacity-100" : "opacity-0")}>
      <iframe
        ref={frame}
        src={`${pageUrl(d.slug)}?embed=1&theme=${startTheme}`}
        title={`${d.name}, ${d.kind.toLowerCase()} dashboard, live (sample data)`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        width={FRAME_W}
        height={FRAME_H}
        style={{ transform: `scale(${scale})` } as CSSProperties}
        className="absolute start-0 top-0 origin-top-left border-0 bg-canvas"
      />
    </div>
  );
}

/** A catalog template, rendered in place at 1280 by 720 and scaled to the panel. */
function TemplateFrame({ d, live }: { d: Screen; live: boolean }) {
  const [box, scale] = useFitScale<HTMLDivElement>();
  const entry = findEntry(d.slug);
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      {entry && live && scale > 0 ? (
        <div
          style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})` } as CSSProperties}
          className="absolute start-0 top-0 origin-top-left animate-reveal overflow-hidden bg-canvas"
        >
          {(entry.demo ?? entry.preview)()}
        </div>
      ) : (
        <Skeleton className="absolute inset-3 rounded-item" />
      )}
    </div>
  );
}

function Slide({ d, index }: { d: Screen; index: number }) {
  const { resolvedTheme } = useTheme();
  const [panel, live] = useLiveWhenSeen<HTMLDivElement>(d.template);
  return (
    <Card variant="framed" className="h-full">
      <div className="flex min-w-0 items-center justify-between gap-4 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="shrink-0 text-body-md-strong text-fg">{d.name}</h3>
          <span className="truncate text-body-sm text-fg-secondary" title={d.kind}>
            {d.kind}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ul aria-label="Built with" className="flex gap-1.5 max-lg:hidden">
            {d.tags.map((t) => (
              <li key={t}>
                <Chip variant="compact" color="soft">
                  {t}
                </Chip>
              </li>
            ))}
          </ul>
          {d.template ? (
            <Chip variant="compact" color="blue">
              Pro
            </Chip>
          ) : (
            <span className="flex items-center gap-1.5 text-caption text-fg-secondary max-md:hidden">
              <StatusDot color="green" pulse aria-hidden />
              Live
            </span>
          )}
          <AriaLink
            href={d.template ? `/components/${d.slug}` : pageUrl(d.slug)}
            {...(d.template ? {} : { target: "_blank", rel: "noopener" })}
            aria-label={d.template ? `Open the ${d.name} template` : `Open ${d.name} full screen, in a new tab`}
            className={cx(buttonStyles.base, buttonStyles.size.sm, buttonStyles.variant.secondary, "gap-1.5")}
          >
            Open
            <ArrowUpRightIcon className="size-4" aria-hidden />
          </AriaLink>
        </div>
      </div>
      <CardPanel className="relative aspect-video flex-none overflow-hidden">
        <div ref={panel} className="absolute inset-0">
          {d.template ? (
            <TemplateFrame d={d} live={live} />
          ) : (
            <>
              {(["light", "dark"] as const).map((theme) => (
                <img
                  key={theme}
                  src={`/showcase/${d.slug}-${theme}.webp`}
                  alt={theme === resolvedTheme && !live ? `${d.name}, ${d.kind.toLowerCase()} dashboard built with Agentic DS (sample data)` : ""}
                  aria-hidden={theme !== resolvedTheme || live}
                  width={2160}
                  height={1350}
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={cx("absolute inset-0 size-full object-cover object-top-left", FADE, theme === resolvedTheme ? "opacity-100" : "opacity-0")}
                />
              ))}
              {live && <LiveFrame d={d} />}
            </>
          )}
        </div>
      </CardPanel>
    </Card>
  );
}

/**
 * One live screen on its own, as a framed card at the page's width: the
 * Templates page leads with it. Same card as the carousel slide.
 */
export function FeaturedScreen({ slug }: { slug: string }) {
  const d = SCREENS.find((screen) => screen.slug === slug);
  return d ? <Slide d={d} index={0} /> : null;
}

/**
 * A slide's width: 16:9 that fits the window's height, up to 84rem (wider than
 * the page column, on purpose), and inside the screen on phones.
 */
const SLIDE_W = { "--slide-w": "min(84rem, calc((100svh - 12rem) * 16 / 9), calc(100vw - 2.5rem))" } as CSSProperties;

export function DashboardShowcase() {
  return (
    <div className="flex flex-col gap-4" style={SLIDE_W}>
      <Carousel
        aria-label="Screens built with Agentic DS"
        align="center"
        gap={64}
        trackClassName="px-[calc((100%-var(--slide-w))/2)] py-1"
        controlsClassName="mx-auto w-(--slide-w)"
      >
        {SCREENS.map((d, i) => (
          <CarouselItem key={d.slug} className="w-(--slide-w)">
            <Slide d={d} index={i} />
          </CarouselItem>
        ))}
      </Carousel>
      <p className="px-5 text-center text-caption text-fg-tertiary">Sample brands and sample data. Every screen is built from the system's components.</p>
    </div>
  );
}
