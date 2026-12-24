import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRightIcon, ArrowUpRightIcon, AtomIcon, BarChartIcon, BoltIcon, BotIcon, BoxIcon, ChatCheckIcon, ChatIcon, CodeIcon, CrownIcon, CursorSparkleIcon, EyeScanIcon, LayersIcon, CodeSparkleIcon, MinusIcon, MotionIcon, PackageIcon, PlugIcon, ShapesIcon, ShieldCheckIcon, TableIcon, TerminalIcon, TokensIcon, WindSolidIcon } from "@agenticuix/react";
import {
  AccentPicker,
  Button,
  Card,
  CardPanel,
  Chip,
  LinkButton,
  Marquee,
  SegmentedControl,
  SegmentedControlItem,
  cx,
  focusRingNative,
  ThemeScope,
  useTheme,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { CATALOG, findEntry } from "../showcase/catalog";
import { InPreview, PreviewWindow } from "../showcase/fit-preview";
import { AccentSpecimen } from "./accent-section";
import { AgentMascots } from "./agent-mascots";
import { AGENTS } from "./agent-mascots";
import { AgentTeam } from "./agent-team";
import { DashboardShowcase } from "./dashboard-showcase";
import { GitHubButton } from "./github-button";
import { IconWall } from "./icon-showcase";
import { ParticleWord } from "./particle-word";
import { CodeBlock } from "./gated-code";
import { InstallCommand, cliCommand, installCommand } from "./install-command";
import { SITE_NAME } from "./meta";
import { HeroSpecimen, NewChip, Page, SectionHeading } from "./pages";
import { ProChip } from "./pro-chip";
import { FREE_COUNT, Faq, PlanGrid, isProEntry } from "./pricing";
import { go } from "./routes";

/**
 * The home page. The hero is a wall of the real components with the headline
 * in a framed card at its centre; under it, the page walks through what the
 * library is: components to install, the design team of agents, the agent
 * kit, templates, charts, the theme, the plans, the ways in and the questions.
 * Everything on it is the system itself, in the framed card style.
 */


const isPro = (slug: string) => {
  const entry = findEntry(slug);
  return entry ? isProEntry(entry) : false;
};

const HOVER = "transition-[background-color,color,border-color] duration-(--ds-motion-duration-base) ease-out motion-reduce:transition-none";

/* ── Motion helpers ──────────────────────────────────────────────────────── */

/** Rises into place the first time it scrolls into view. Still for reduced motion. */
function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cx(
        "transition-[opacity,translate] duration-(--ds-motion-duration-slow) ease-enter motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A live catalogue demo in a framed card: the name row sits in the shell and
 * links to the component's page, the demo sits in the inset panel.
 */
function Tile({ slug, className, demo = false, tall = false }: { slug: string; className?: string; demo?: boolean; /** Blocks and charts: shown whole in a preview window. */ tall?: boolean }) {
  const entry = findEntry(slug);
  if (!entry) return null;
  const Render = demo ? (entry.demo ?? entry.preview) : entry.preview;
  return (
    <Card variant="framed" className={cx("h-full min-w-0", className)}>
      <a
        href={`/components/${entry.slug}`}
        className={cx("group flex items-center justify-between gap-3 rounded-item px-3 py-2 pointer-coarse:min-h-11 text-body-sm-strong text-fg hover:bg-surface/55", HOVER, focusRingNative)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate" title={entry.name}>
            {entry.name}
          </span>
          {isPro(slug) && <ProChip />}
        </span>
        <ArrowUpRightIcon
          aria-hidden
          className="size-4 shrink-0 text-icon-secondary transition-transform duration-(--ds-motion-duration-base) ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
        />
      </a>
      <CardPanel className={cx("flex flex-1 items-center justify-center overflow-hidden p-5", tall ? "min-h-80" : "min-h-56")}>
        {tall ? (
          // Charts and blocks show whole: the window takes their height instead of a fixed crop.
          <PreviewWindow maxHeight={560}>
            <Render />
          </PreviewWindow>
        ) : (
          <Render />
        )}
      </CardPanel>
    </Card>
  );
}

/* ── 1. Hero: a wall of components around the headline ───────────────────── */

/** Six columns of real components. The middle ones sit behind the headline card. */
const WALL: string[][] = [
  ["stat-card", "switch-card", "line-chart", "avatar-group", "slider"],
  ["donut-chart", "activity-rings", "segmented-control", "toast", "input-otp"],
  ["calendar", "button", "tabs", "progress-circle", "meter"],
  ["agent-thinking", "bar-list", "checkbox-card", "pagination"],
  ["task-list", "date-picker", "rating", "radial-chart"],
  ["revenue-chart", "notification", "select", "agent-progress"],
];

/** Which columns show at each width: two on a phone, up to six on a wide screen. */
const COLUMN_SHOWN = ["", "", "max-sm:hidden", "max-lg:hidden", "max-xl:hidden", "max-2xl:hidden"];

/**
 * Draws a preview at a comfortable width, then scales it down to the tile, so
 * a chart or a composer keeps its real layout however narrow the column is.
 */
function ScaledPreview({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!outer || !inner) return;
    // offsetWidth and offsetHeight ignore the scale, so measuring can't feed back into itself.
    const measure = () => setScale(Math.min(1, outer.clientWidth / Math.max(1, inner.offsetWidth), outer.clientHeight / Math.max(1, inner.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="flex size-full items-center justify-center overflow-hidden">
      <div ref={content} className="flex h-52 w-72 shrink-0 items-center justify-center" style={{ scale }}>
        <InPreview.Provider value>{children}</InPreview.Provider>
      </div>
    </div>
  );
}

/** One component in the wall: a small framed card. It's scenery, so it can't be focused or pressed. */
function WallTile({ slug }: { slug: string }) {
  const entry = findEntry(slug);
  if (!entry) return null;
  return (
    <Card variant="framed" className="w-full shrink-0">
      <p className="truncate px-3 py-1.5 text-caption text-fg-secondary">{entry.name}</p>
      <CardPanel className="flex h-48 flex-none items-center justify-center overflow-hidden p-2">
        <ScaledPreview>{entry.preview()}</ScaledPreview>
      </CardPanel>
    </Card>
  );
}

function ComponentWall() {
  return (
    <div inert aria-hidden className="absolute inset-0 -z-10 grid grid-cols-2 gap-4 px-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {WALL.map((column, i) => (
        <Marquee key={i} vertical reverse={i % 2 === 1} pauseOnHover={false} gap={4} speed={i % 2 === 0 ? 7 : 9} className={cx("h-full motion-reduce:overflow-hidden", COLUMN_SHOWN[i])}>
          {column.map((slug) => (
            <WallTile key={slug} slug={slug} />
          ))}
        </Marquee>
      ))}
    </div>
  );
}

/** The kinds of product the hero names, one after another. */
const HERO_FOR = ["financial products", "AI products", "SaaS products", "health products", "admin dashboards"];

/** What the system supports, named in the hero. Only what the packages really ship with or run in. */
const SUPPORT: { label: string; icon: IconComponent; tone: string }[] = [
  { label: "React 19", icon: AtomIcon, tone: "bg-tag-blue text-tag-blue-fg" },
  { label: "Next.js", icon: LayersIcon, tone: "bg-tag-yellow text-tag-yellow-fg" },
  { label: "Vite", icon: BoltIcon, tone: "bg-tag-orange text-tag-orange-fg" },
  { label: "TypeScript", icon: CodeIcon, tone: "bg-tag-blue text-tag-blue-fg" },
  { label: "Tailwind CSS v4", icon: WindSolidIcon, tone: "bg-tag-cyan text-tag-cyan-fg" },
  { label: "React Aria", icon: ShieldCheckIcon, tone: "bg-tag-purple text-tag-purple-fg" },
  { label: "Recharts", icon: BarChartIcon, tone: "bg-tag-blue text-tag-blue-fg" },
  { label: "Motion", icon: MotionIcon, tone: "bg-tag-rose text-tag-rose-fg" },
  { label: "TanStack Table", icon: TableIcon, tone: "bg-tag-orange text-tag-orange-fg" },
  { label: "Design tokens", icon: TokensIcon, tone: "bg-tag-lime text-tag-lime-fg" },
  { label: "MCP", icon: PlugIcon, tone: "bg-tag-purple text-tag-purple-fg" },
];

/** Inside the hero card, under the buttons: everything the system supports, passing by in one quiet row. */
function SupportFor() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <p className="text-caption text-fg-tertiary">Support for</p>
      <Marquee speed={2.4} gap={8} className="w-full mask-x-from-85% mask-x-to-100%">
        <ul aria-label="Supported technologies" className="flex items-center gap-7">
          {SUPPORT.map(({ label, icon: Icon, tone }) => (
            <li key={label} className="flex shrink-0 items-center gap-2 text-body-md text-fg-secondary">
              <span aria-hidden className={cx("flex size-7 items-center justify-center rounded-control-sm", tone)}>
                <Icon className="size-4" />
              </span>
              <span className="whitespace-nowrap">{label}</span>
            </li>
          ))}
        </ul>
      </Marquee>
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero" className="relative isolate flex min-h-176 items-center overflow-hidden pt-16 pb-6 sm:min-h-192 lg:pt-10">
      <ComponentWall />
      {/* The wall fades out towards the centre so the headline card reads, and into the page at the bottom. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-radial from-canvas from-15% via-canvas/60 via-40% to-transparent to-70% max-sm:bg-canvas/70 max-sm:bg-none" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-b from-transparent via-canvas via-55% to-canvas" />

      <Page className="items-center">
        {/* The card melts into the page: its lower part fades out, and the agents stand where it ends. */}
        <div className="relative w-full max-w-4xl">
        <Card variant="framed" className="w-full mask-b-from-72% mask-b-to-98% shadow-overlay">
          <a href="/docs/design-team" className={cx("group flex items-center justify-center gap-2 rounded-item px-3 py-2 pointer-coarse:min-h-11 text-body-sm text-fg-secondary hover:bg-surface/55 hover:text-fg", HOVER, focusRingNative)}>
            <NewChip />
            <span className="truncate">A design team of agents builds with you</span>
            <ArrowRightIcon aria-hidden className="size-4 shrink-0 transition-transform duration-(--ds-motion-duration-base) ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100" />
          </a>
          <CardPanel className="flex flex-col items-center gap-6 px-5 pt-10 pb-28 text-center sm:px-10 sm:pt-14 sm:pb-36 lg:pt-12">
            <h1 id="hero" className="max-w-3xl text-display-md font-semibold tracking-tight text-fg sm:text-display-lg lg:text-display-xl">
              <span className="sr-only">Your agentic design system for {HERO_FOR.join(", ")}</span>
              {/* Three lines: the name on two, then "for" and the kind of product. A phone is too
                  narrow for that last line, so there "for" ends the second and the product stands alone. */}
              <span aria-hidden>
                <span className="block">Your agentic</span>
                <span className="block">
                  design system<span className="md:hidden"> for</span>
                </span>
                <span className="block">
                  <span className="max-md:hidden">for </span>
                  {/* Each kind of product arrives as a swarm of particles that settles into the words. */}
                  <ParticleWord words={HERO_FOR} className="text-fg-accent" />
                </span>
              </span>
            </h1>
            {/* Two lines of about the same length, never a long one over a short one. */}
            <p className="max-w-2xl text-body-lg text-balance text-fg-secondary">
              {CATALOG.length} React components, charts and templates, and a team of agents that builds with them and checks every screen.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="md" variant="secondary" onPress={go("/docs/installation")}>
                Start for free
              </Button>
              <Button size="md" leadingIcon={CrownIcon} trailingIcon={ArrowRightIcon} onPress={go("/pricing")}>
                Get Pro Access
              </Button>
            </div>
            <SupportFor />
          </CardPanel>
        </Card>
        </div>
        {/* The agents stand where the card melts away, wider than the card itself. */}
        <div className="relative -mt-20 flex w-full justify-center sm:-mt-32">
          <AgentMascots className="max-w-6xl" />
        </div>
      </Page>
    </section>
  );
}

/* ── Dashboards built with the system ───────────────────────────────────── */

function Dashboards() {
  const { resolvedTheme, setTheme } = useTheme();
  const control = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="dashboards" className="relative isolate flex flex-col gap-10 overflow-hidden pt-10 pb-20 sm:pt-12 sm:pb-24">
      <div aria-hidden className="dot-backdrop -z-10" />
      <Page className="items-center gap-5 text-center">
        <Reveal className="flex flex-col items-center gap-5">
          <Chip variant="caption" color="blue">
            Designed by the agent team
          </Chip>
          <h2 id="dashboards" className="max-w-3xl scroll-mt-24 text-display-sm font-semibold tracking-tight text-balance text-fg sm:text-display-md">
            Real screens, designed and checked by our agents
          </h2>
          <p className="max-w-2xl text-body-lg text-pretty text-fg-secondary">Live dashboards and templates, in light and dark.</p>
          <div ref={control}>
            <SegmentedControl
              aria-label="Theme of the dashboards"
              selectedKeys={[resolvedTheme]}
              onSelectionChange={(keys) => {
                const next = [...keys][0] as "light" | "dark" | undefined;
                if (!next || next === resolvedTheme) return;
                const r = control.current?.getBoundingClientRect();
                setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
              }}
            >
              <SegmentedControlItem id="light">Light</SegmentedControlItem>
              <SegmentedControlItem id="dark">Dark</SegmentedControlItem>
            </SegmentedControl>
          </div>
        </Reveal>
      </Page>
      <Reveal className="min-w-0">
        <DashboardShowcase />
      </Reveal>
    </section>
  );
}

/* ── Supported technologies ──────────────────────────────────────────────── */

const STACK: { title: string; text: string; tone: string; items: { label: string; icon: IconComponent }[] }[] = [
  {
    title: "Built on",
    text: "Modern, typed and accessible.",
    tone: "bg-tag-blue text-tag-blue-fg",
    items: [
      { label: "React 19", icon: AtomIcon },
      { label: "TypeScript", icon: CodeIcon },
      { label: "Tailwind CSS v4", icon: WindSolidIcon },
      { label: "React Aria", icon: ShieldCheckIcon },
      { label: "Motion", icon: MotionIcon },
      { label: "Recharts", icon: BarChartIcon },
    ],
  },
  {
    title: "Runs in",
    text: "Any React framework or package manager.",
    tone: "bg-tag-orange text-tag-orange-fg",
    items: [
      { label: "Vite", icon: BoltIcon },
      { label: "Next.js", icon: LayersIcon },
      { label: "npm", icon: PackageIcon },
      { label: "pnpm", icon: PackageIcon },
      { label: "Yarn", icon: PackageIcon },
      { label: "Bun", icon: PackageIcon },
    ],
  },
  {
    title: "Works with your AI tool",
    text: "One MCP server for every AI tool.",
    tone: "bg-tag-purple text-tag-purple-fg",
    items: [
      { label: "Claude Code", icon: TerminalIcon },
      { label: "Cursor", icon: CursorSparkleIcon },
      { label: "VS Code", icon: CodeIcon },
      { label: "Claude Desktop", icon: BotIcon },
      { label: "Windsurf", icon: CodeSparkleIcon },
      { label: "Any MCP client", icon: PlugIcon },
    ],
  },
];

function Stack() {
  return (
    <section aria-labelledby="stack" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="stack"
          title="Works with the stack you already have"
          description="Drops into your React app and your AI tool."
          action={
            <LinkButton href="/docs/installation" variant="secondary" trailingIcon={ArrowRightIcon}>
              Installation
            </LinkButton>
          }
        />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STACK.map(({ title, text, tone, items }, i) => (
          <Reveal key={title} delay={i * 80}>
            <Card variant="framed" className="h-full">
              <div className="flex flex-col gap-0.5 px-3 py-2.5">
                <h3 className="text-body-md-strong text-fg">{title}</h3>
                <p className="text-body-sm text-pretty text-fg-secondary">{text}</p>
              </div>
              <CardPanel className="flex-1 p-2">
                <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {items.map(({ label, icon: Icon }) => (
                    <li key={label} className="flex min-w-0 items-center gap-2.5 px-2 py-2 text-body-sm text-fg">
                      <span aria-hidden className={cx("flex size-8 shrink-0 items-center justify-center rounded-control-sm", tone)}>
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 text-pretty">{label}</span>
                    </li>
                  ))}
                </ul>
              </CardPanel>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 2. Install and browse ───────────────────────────────────────────────── */

function Components() {
  return (
    <section aria-labelledby="live" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="live"
          title="Install live, working components"
          description={`Real components, not pictures. ${FREE_COUNT} are free.`}
          action={
            <LinkButton href="/components" variant="secondary" trailingIcon={ArrowRightIcon}>
              Browse all components
            </LinkButton>
          }
        />
      </Reveal>
      <Reveal>
        <InstallCommand label="Add with the CLI" command={(m) => cliCommand(m, "add button select date-picker")} />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
        <Reveal className="md:col-span-3 lg:col-span-7">
          <Tile slug="meeting-scheduler" />
        </Reveal>
        <Reveal className="md:col-span-3 lg:col-span-5" delay={80}>
          <Tile slug="stat-card" />
        </Reveal>
        <Reveal className="md:col-span-6 lg:col-span-8">
          <Tile slug="data-table" />
        </Reveal>
        <Reveal className="md:col-span-3 lg:col-span-4" delay={80}>
          <Tile slug="range-calendar" />
        </Reveal>
        <Reveal className="md:col-span-3 lg:col-span-4">
          <Tile slug="color-picker" />
        </Reveal>
        <Reveal className="md:col-span-3 lg:col-span-4" delay={80}>
          <Tile slug="command-palette" />
        </Reveal>
        <Reveal className="md:col-span-3 lg:col-span-4" delay={160}>
          <Tile slug="file-upload" />
        </Reveal>
      </div>
    </section>
  );
}

/* ── 3. The design team of agents ────────────────────────────────────────── */

const TEAM_POINTS: { icon: IconComponent; title: string; text: string }[] = [
  {
    icon: ChatIcon,
    title: "It asks first",
    text: "Nimbus asks about your brand before anything is built.",
  },
  {
    icon: ShapesIcon,
    title: "It builds from the system",
    text: "Pixel uses the real components only, never look-alikes.",
  },
  {
    icon: EyeScanIcon,
    title: "It checks after every deploy",
    text: "Scout tests light, dark, desktop and phone. Zero failures.",
  },
];

function Team() {
  return (
    <section aria-labelledby="team" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="team"
          title="A design team of agents, in your AI tool"
          description="Five agents that plan, build and check, in order."
          action={
            <LinkButton href="/docs/design-team" variant="secondary" trailingIcon={ArrowRightIcon}>
              How the team works
            </LinkButton>
          }
        />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {TEAM_POINTS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 80}>
            <div className="flex h-full flex-col gap-3 rounded-surface border border-line bg-surface p-5">
              <span aria-hidden className="flex size-9 items-center justify-center rounded-control-md bg-muted text-icon">
                <Icon className="size-4.5" />
              </span>
              <h3 className="text-body-md-strong text-fg">{title}</h3>
              <p className="text-body-sm text-pretty text-fg-secondary">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="min-w-0">
        <AgentTeam />
      </Reveal>
    </section>
  );
}

/* ── Not just a design system ────────────────────────────────────────────── */

const PLAIN_DS = [
  "Components and tokens, and you wire them up yourself",
  "Your AI tool guesses, and invents look-alike buttons",
  "The rules live in docs, and quietly break",
  "You check every screen by hand",
];

const AGENTIC_DS: { icon: IconComponent; text: string }[] = [
  { icon: PlugIcon, text: "Components, tokens and rules inside your AI tool, through the MCP server" },
  { icon: ChatIcon, text: "A design manager asks about your brand before anything is built" },
  { icon: ShapesIcon, text: "Five agents plan, build and review with real components, gate by gate" },
  { icon: EyeScanIcon, text: "After every deploy, the QA checker tests light, dark, desktop and phone" },
];

function NotJustDesignSystem() {
  return (
    <section aria-labelledby="agentic" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="agentic"
          title="Not just a design system. An agentic design system."
          description="A design system gives you components. Agentic DS also gives your AI tool a design team that uses them the right way, every time."
        />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Reveal>
          <div className="flex h-full flex-col gap-5 rounded-surface border border-line bg-surface p-6">
            <h3 className="text-eyebrow text-fg-secondary uppercase">A design system</h3>
            <ul className="flex flex-col gap-3.5">
              {PLAIN_DS.map((text) => (
                <li key={text} className="flex items-start gap-3 text-body-md text-fg-secondary">
                  <MinusIcon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-icon-secondary" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <div className="relative isolate flex h-full flex-col gap-5 overflow-hidden rounded-surface border border-line bg-surface p-6 shadow-raised ring-2 ring-accent-600">
            <div aria-hidden className="pointer-events-none absolute -end-16 -top-24 -z-10 size-72 bg-radial from-accent-600/15 to-transparent to-70%" />
            <h3 className="text-eyebrow text-fg-accent uppercase">{SITE_NAME}</h3>
            <ul className="flex flex-col gap-3.5">
              {AGENTIC_DS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-body-md text-fg">
                  <Icon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-fg-accent" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── 4. The agent kit ────────────────────────────────────────────────────── */

const AGENT_KIT = ["composer", "task-list", "agent-progress", "questionnaire"];

function AgentKit() {
  return (
    <section aria-labelledby="agent-kit" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="agent-kit"
          title="Build your agent interface in an afternoon"
          description="Composer, progress, tasks and questions, ready."
          action={
            <LinkButton href="/section/blocks" variant="secondary" trailingIcon={ArrowRightIcon}>
              See all blocks
            </LinkButton>
          }
        />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {AGENT_KIT.map((slug, i) => (
          <Reveal key={slug} delay={(i % 2) * 80}>
            <Tile slug={slug} tall />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 5. Templates ────────────────────────────────────────────────────────── */

/* ── 6. Charts ───────────────────────────────────────────────────────────── */

const CHARTS = ["revenue-chart", "funnel-chart", "heatmap-chart", "sankey-chart"];
/** The chart count, rounded down to the ten: "50+" while there are 50 to 59. */
const CHARTS_PLUS = `${Math.floor(CATALOG.filter((e) => e.group === "Charts").length / 10) * 10}+`;

function Charts() {
  return (
    <section aria-labelledby="charts" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="charts"
          title={`${CHARTS_PLUS} charts, and a growing collection`}
          description="One shell, one palette, light and dark."
          action={
            <LinkButton href="/section/charts" variant="secondary" trailingIcon={ArrowRightIcon}>
              Browse all charts
            </LinkButton>
          }
        />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {CHARTS.map((slug, i) => (
          <Reveal key={slug} delay={(i % 2) * 80}>
            <Tile slug={slug} tall />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── Icons ───────────────────────────────────────────────────────────────── */

/** 1,374 icons in 16 styles each (four corners, four tones): 21,984 files, so "21,000+". */
const ICON_VARIANTS = "21,000+";

function Icons() {
  return (
    <Reveal>
      <Card variant="framed" as="section" aria-labelledby="icons">
        <CardPanel className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <Chip variant="caption" color="blue">
              {SITE_NAME} Icons
            </Chip>
            <h2 id="icons" className="text-display-sm tracking-tight text-balance text-fg">
              {ICON_VARIANTS} icons, drawn to move
            </h2>
            <p className="text-body-lg text-pretty text-fg-secondary">1,374 icons in 16 styles. Free.</p>
            <div className="flex flex-wrap items-center gap-3">
              <LinkButton href="/icons" variant="secondary" trailingIcon={ArrowRightIcon}>
                Browse the icons
              </LinkButton>
              <Chip variant="compact" color="soft">
                Animated set with Pro
              </Chip>
            </div>
          </div>
          <IconWall className="lg:col-span-7" />
        </CardPanel>
      </Card>
    </Reveal>
  );
}

/* ── 7. One theme ────────────────────────────────────────────────────────── */

function ThemeShowcase() {
  const { resolvedTheme, setTheme } = useTheme();
  const control = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="themes" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="themes"
          title="One smooth theme, light and dark"
          description="The same screen in both. Switch the page here."
          action={
            <div ref={control} className="flex flex-wrap items-center gap-3">
              <SegmentedControl
                aria-label="Theme of the page"
                selectedKeys={[resolvedTheme]}
                onSelectionChange={(keys) => {
                  const next = [...keys][0] as "light" | "dark" | undefined;
                  if (!next || next === resolvedTheme) return;
                  const r = control.current?.getBoundingClientRect();
                  setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
                }}
              >
                <SegmentedControlItem id="light">Light</SegmentedControlItem>
                <SegmentedControlItem id="dark">Dark</SegmentedControlItem>
              </SegmentedControl>
              <LinkButton href="/docs/theming" variant="secondary" trailingIcon={ArrowRightIcon}>
                Theming
              </LinkButton>
            </div>
          }
        />
      </Reveal>
      {/* The same form twice, one pinned to each theme, so both show whichever the page is in. */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(["light", "dark"] as const).map((theme, i) => (
          <Reveal key={theme} delay={i * 80}>
            <ThemeScope theme={theme} className="flex h-full flex-col gap-4 rounded-surface border border-line bg-canvas p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-body-md-strong text-fg">{theme === "light" ? "Light" : "Dark"}</span>
                {resolvedTheme === theme && (
                  <Chip variant="compact" color="blue">
                    This page
                  </Chip>
                )}
              </div>
              <HeroSpecimen />
            </ThemeScope>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** One accent, every control. The heading sits top left like every other section. */
function AccentSection() {
  return (
    <section aria-labelledby="accent" className="flex flex-col gap-10">
      <SectionHeading id="accent" title="One accent for everything you press" description="Pick a colour and the page re-tints." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col gap-3 rounded-surface border border-line bg-surface p-5 lg:col-span-5">
          <h3 className="text-body-md-strong text-fg">Accent colour</h3>
          <AccentPicker />
        </div>
        <div className="lg:col-span-7">
          <AccentSpecimen />
        </div>
      </div>
    </section>
  );
}

/* ── 8. Pricing ──────────────────────────────────────────────────────────── */

function Pricing() {
  return (
    <section aria-labelledby="pricing" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="pricing"
          title="Buy once. Build forever."
          description="Free to start. Pro is paid once, never renewed, and 50% off at launch."
          action={
            <LinkButton href="/pricing" variant="secondary" trailingIcon={ArrowRightIcon}>
              Compare plans
            </LinkButton>
          }
        />
      </Reveal>
      <Reveal>
        <PlanGrid />
      </Reveal>
    </section>
  );
}

/* ── 9. Three ways in ────────────────────────────────────────────────────── */

const WAYS: { title: string; icon: IconComponent; text: string; body: ReactNode; link: { label: string; href: string } }[] = [
  {
    title: "Install the package",
    icon: BoxIcon,
    text: "Keep the components in node_modules and update them with a version bump.",
    body: <InstallCommand label="Install the package" command={(m) => installCommand(m, "@agenticuix/react @agenticuix/styles")} />,
    link: { label: "Installation", href: "/docs/installation" },
  },
  {
    title: "Copy the source",
    icon: TerminalIcon,
    text: "Add one component, with the files it uses, as code you own and change.",
    body: <InstallCommand label="Add with the CLI" command={(m) => cliCommand(m, "add context-menu")} />,
    link: { label: "CLI", href: "/docs/cli" },
  },
  {
    title: "Hand it to your AI",
    icon: BotIcon,
    text: "The MCP server gives Claude Code, Cursor and VS Code the real components and rules.",
    body: <CodeBlock code="claude mcp add agentic-ds -- npx -y @agenticuix/mcp" language="bash" />,
    link: { label: "Set up your AI tool", href: "/ai" },
  },
];

function WaysIn() {
  return (
    <section aria-labelledby="ways-in" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading id="ways-in" title="Three ways in" description="Same components, your choice." />
      </Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {WAYS.map(({ title, icon: Icon, text, body, link }, i) => (
          <Reveal key={title} delay={i * 80}>
            <Card variant="framed" className="h-full">
              <div className="flex items-center gap-3 px-3 py-2.5">
                <span aria-hidden className="flex size-8 items-center justify-center rounded-control-sm bg-surface text-icon">
                  <Icon className="size-4" />
                </span>
                <h3 className="text-body-md-strong text-fg">{title}</h3>
              </div>
              <CardPanel className="flex flex-1 flex-col gap-4 p-4">
                <p className="text-body-sm text-pretty text-fg-secondary">{text}</p>
                <div className="mt-auto min-w-0">{body}</div>
                <LinkButton href={link.href} variant="secondary" size="small" trailingIcon={ArrowRightIcon} className="self-start">
                  {link.label}
                </LinkButton>
              </CardPanel>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── 10. The free tier ───────────────────────────────────────────────────── */

const FREE_POINTS = [`${FREE_COUNT} free components, every core one included`, "The theme, tokens and both corner options", "Every Agentic DS icon, the CLI and the MCP server", "MIT licence, commercial use"];

function FreeTier() {
  return (
    <Reveal>
      <Card variant="framed" as="section" aria-labelledby="free">
        <CardPanel className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <h2 id="free" className="text-display-sm tracking-tight text-balance text-fg">
              The free tier is real, and it is open source
            </h2>
            <p className="max-w-xl text-body-lg text-pretty text-fg-secondary">No account, no card, no key.</p>
            <div className="flex flex-wrap gap-3">
              <Button size="md" trailingIcon={ArrowRightIcon} onPress={go("/docs/installation")}>
                Install for free
              </Button>
              <GitHubButton />
            </div>
          </div>
          <ul className="flex flex-col gap-3 lg:col-span-5">
            {FREE_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-body-md text-fg">
                <ChatCheckIcon aria-hidden className="mt-0.5 size-4.5 shrink-0 text-accent-600" />
                {point}
              </li>
            ))}
          </ul>
        </CardPanel>
      </Card>
    </Reveal>
  );
}

/* ── 11. Questions ───────────────────────────────────────────────────────── */

function Questions() {
  return (
    <section aria-labelledby="faq" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <Reveal className="flex flex-col items-start gap-4 lg:col-span-4">
        <h2 id="faq" className="text-display-sm tracking-tight text-fg">
          Questions
        </h2>
        <p className="text-body-lg text-pretty text-fg-secondary">The short answers.</p>
        <LinkButton href="/docs/faq" variant="secondary" trailingIcon={ArrowRightIcon}>
          All questions
        </LinkButton>
      </Reveal>
      <Reveal className="min-w-0 lg:col-span-8" delay={80}>
        <Faq limit={6} />
      </Reveal>
    </section>
  );
}

/* ── 12. Closing call to action ──────────────────────────────────────────── */

const CLOSING_CSS = `
.closing-agent{transform-origin:50% 100%;animation:closing-bob 2.8s var(--ds-motion-easing-standard) infinite alternate;animation-delay:var(--d)}
@keyframes closing-bob{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-6%) rotate(2deg)}}
@media (prefers-reduced-motion:reduce){.closing-agent{animation:none}}
`;

/** The last call to action: the agents gather along the bottom of a glowing card. */
function Closing() {
  return (
    <Reveal>
      <Card variant="framed" as="section" aria-labelledby="closing">
        <style>{CLOSING_CSS}</style>
        <CardPanel className="relative isolate flex flex-col items-center gap-6 overflow-hidden px-6 pt-16 text-center sm:pt-20">
          {/* One soft glow in the accent behind the heading; the card stays light and calm. */}
          <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-linear-to-b from-accent-600/10 via-accent-600/5 to-transparent" />
          <div aria-hidden className="dot-backdrop -z-10 opacity-50" />
          <Chip variant="caption" color="blue">
            Five agents, ready when you are
          </Chip>
          <h2 id="closing" className="max-w-3xl text-display-md font-semibold tracking-tight text-balance text-fg sm:text-display-lg">
            Start building agentic interfaces with <span className="text-fg-accent">{SITE_NAME}</span>
          </h2>
          <p className="max-w-xl text-body-lg text-pretty text-fg-secondary">Start with one component. Keep the whole team.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="md" leadingIcon={CrownIcon} trailingIcon={ArrowRightIcon} onPress={go("/pricing")}>
              Get Pro Access
            </Button>
            <Button size="md" variant="secondary" onPress={go("/docs/installation")}>
              Start for free
            </Button>
          </div>
          <ul aria-label="The agent team" className="mt-4 grid w-full max-w-2xl grid-cols-5 items-end gap-2 sm:mt-8">
            {AGENTS.map((a, i) => (
              <li key={a.name} title={`${a.name}, ${a.role}`} className="flex justify-center">
                <img
                  src={`/agents/${a.model}.webp`}
                  alt={`${a.name}, ${a.role.toLowerCase()}`}
                  width={320}
                  height={320}
                  loading="lazy"
                  className="closing-agent h-20 w-auto translate-y-2 object-contain sm:h-32"
                  style={{ ["--d" as string]: `${i * -0.55}s` }}
                />
              </li>
            ))}
          </ul>
        </CardPanel>
      </Card>
    </Reveal>
  );
}

/* ── The page ────────────────────────────────────────────────────────────── */

export function HomePage() {
  return (
    <div className="flex flex-col">
      <Hero />
      <Dashboards />
      <Page className="gap-24 pt-4 pb-20 sm:gap-32 sm:pb-24">
        <Components />
        <NotJustDesignSystem />
        <Team />
        <Stack />
        <AgentKit />
        <Charts />
        <Icons />
        <ThemeShowcase />
        <Reveal>
          <AccentSection />
        </Reveal>
        <Pricing />
        <WaysIn />
        <FreeTier />
        <Questions />
        <Closing />
      </Page>
    </div>
  );
}
