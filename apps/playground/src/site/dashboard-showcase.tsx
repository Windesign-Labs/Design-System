import { Card, CardPanel, Carousel, CarouselItem, Chip, cx, useTheme } from "@windesign-ds/react";

/**
 * The dashboards built with the system, one at a time in a carousel that
 * runs the full width of the screen: the current one sits in the middle and
 * its neighbours carry on to the screen's edges, never cut by the page column. Each
 * slide is a framed card: the name row in the shell, the screenshot in the
 * panel. Both theme pictures are stacked and cross-fade when the theme
 * changes (M6), so the slide never flashes while a picture loads.
 */

type Dashboard = { slug: string; name: string; kind: string; tags: string[] };

const DASHBOARDS: Dashboard[] = [
  { slug: "analytics-home", name: "Lumen", kind: "Product analytics home", tags: ["Charts", "World map", "Side navigation"] },
  { slug: "finance", name: "Sprout", kind: "Personal finance", tags: ["Stacked bars", "Goals", "KPI tiles"] },
  { slug: "dental", name: "Pearl", kind: "Dental clinic", tags: ["Patient queue", "Calendar", "AI calls"] },
  { slug: "users", name: "Atrium", kind: "User management", tags: ["Data table", "Filters", "Roles"] },
];

const FADE = "transition-opacity duration-(--ds-motion-duration-slow) ease-out motion-reduce:transition-none";

function Slide({ d, index }: { d: Dashboard; index: number }) {
  const { resolvedTheme } = useTheme();
  return (
    <Card variant="framed" className="h-full">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="text-body-md-strong text-fg">{d.name}</h3>
          <span className="truncate text-body-sm text-fg-secondary" title={d.kind}>
            {d.kind}
          </span>
        </div>
        <ul aria-label="Built with" className="flex flex-wrap gap-1.5 max-sm:hidden">
          {d.tags.map((t) => (
            <li key={t}>
              <Chip variant="compact" color="soft">
                {t}
              </Chip>
            </li>
          ))}
        </ul>
      </div>
      <CardPanel className="relative aspect-16/10 flex-none overflow-hidden">
        {(["light", "dark"] as const).map((theme) => (
          <img
            key={theme}
            src={`/showcase/${d.slug}-${theme}.webp`}
            alt={theme === resolvedTheme ? `${d.name}, ${d.kind.toLowerCase()} dashboard built with Smart UI (sample data)` : ""}
            aria-hidden={theme !== resolvedTheme}
            width={2160}
            height={1350}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            className={cx("absolute inset-0 size-full object-cover object-top-left", FADE, theme === resolvedTheme ? "opacity-100" : "opacity-0")}
          />
        ))}
      </CardPanel>
    </Card>
  );
}

export function DashboardShowcase() {
  return (
    <div className="flex flex-col gap-4">
      <Carousel
        aria-label="Dashboards built with Smart UI"
        align="center"
        gap={20}
        trackClassName="px-[max(1.25rem,calc((100%-80rem)/2))] py-1"
        controlsClassName="mx-auto w-full max-w-7xl px-5 sm:px-8"
      >
        {DASHBOARDS.map((d, i) => (
          <CarouselItem key={d.slug} className="w-full max-w-7xl">
            <Slide d={d} index={i} />
          </CarouselItem>
        ))}
      </Carousel>
      <p className="px-5 text-center text-caption text-fg-tertiary">Sample brands and sample data. Every screen is built from the system's components.</p>
    </div>
  );
}
