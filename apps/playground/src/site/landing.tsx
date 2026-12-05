import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiBox3Line,
  RiChatCheckLine,
  RiCodeSSlashLine,
  RiGithubFill,
  RiQuestionAnswerLine,
  RiReactjsLine,
  RiRobot2Line,
  RiSearchEyeLine,
  RiShapesLine,
  RiShieldCheckLine,
  RiTailwindCssFill,
  RiTerminalBoxLine,
} from "@remixicon/react";
import {
  Button,
  Card,
  CardHeader,
  CardPanel,
  Chip,
  CopyButton,
  LinkButton,
  Marquee,
  PillTab,
  PillTabList,
  SegmentedControl,
  SegmentedControlItem,
  cx,
  focusRingNative,
  useTheme,
} from "@windesign-ds/react";
import type { IconComponent } from "@windesign-ds/react";
import { CATALOG, findEntry } from "../showcase/catalog";
import { InPreview, PreviewWindow } from "../showcase/fit-preview";
import { AccentSection } from "./accent-section";
import { AgentTeam } from "./agent-team";
import { CodeBlock, SignInGate } from "./gated-code";
import { InstallCommand, cliCommand, installCommand } from "./install-command";
import { REPO_URL, SITE_NAME } from "./meta";
import { HeroSpecimen, NewChip, Page, SectionHeading } from "./pages";
import { FREE_COUNT, Faq, PRO_GROUPS, PlanGrid } from "./pricing";

/**
 * The home page. The hero is a wall of the real components with the headline
 * in a framed card at its centre; under it, the page walks through what the
 * library is: components to install, the design team of agents, the agent
 * kit, templates, charts, the theme, the plans, the ways in and the questions.
 * Everything on it is the system itself, in the framed card style.
 */

const go = (hash: string) => () => {
  window.location.hash = hash;
};

const isPro = (slug: string) => {
  const entry = findEntry(slug);
  return entry ? PRO_GROUPS.includes(entry.group) : false;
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
        href={`#/components/${entry.slug}`}
        className={cx("group flex items-center justify-between gap-3 rounded-item px-3 py-2 text-body-sm-strong text-fg hover:bg-surface/55", HOVER, focusRingNative)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate" title={entry.name}>
            {entry.name}
          </span>
          {isPro(slug) && (
            <Chip variant="compact" color="blue">
              Pro
            </Chip>
          )}
        </span>
        <RiArrowRightUpLine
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

const TECH: { label: string; icon: IconComponent }[] = [
  { label: "React 19", icon: RiReactjsLine },
  { label: "Tailwind CSS v4", icon: RiTailwindCssFill },
  { label: "React Aria", icon: RiShieldCheckLine },
  { label: "TypeScript", icon: RiCodeSSlashLine },
];
const INSTALL = "npx windesign-ds@latest init";

function Hero() {
  return (
    <section aria-labelledby="hero" className="relative isolate flex min-h-176 items-center overflow-hidden border-b border-line py-16 sm:min-h-192">
      <ComponentWall />
      {/* The wall fades out towards the centre so the headline card reads, and into the page at the bottom. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-radial from-canvas from-15% via-canvas/60 via-40% to-transparent to-70% max-sm:bg-canvas/70 max-sm:bg-none" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-b from-transparent to-canvas" />

      <Page className="items-center">
        <Card variant="framed" className="w-full max-w-3xl shadow-overlay">
          <a href="#/docs/design-team" className={cx("group flex items-center justify-center gap-2 rounded-item px-3 py-2 text-body-sm text-fg-secondary hover:bg-surface/55 hover:text-fg", HOVER, focusRingNative)}>
            <NewChip />
            <span className="truncate">A design team of agents builds with you</span>
            <RiArrowRightLine aria-hidden className="size-4 shrink-0 transition-transform duration-(--ds-motion-duration-base) ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100" />
          </a>
          <CardPanel className="flex flex-col items-center gap-6 px-5 py-10 text-center sm:px-10 sm:py-14">
            <h1 id="hero" className="max-w-2xl text-display-md font-semibold tracking-tight text-balance text-fg sm:text-display-lg">
              The <span className="whitespace-nowrap">all-in-one</span> <span className="text-accent-600">agentic</span> UI library
            </h1>
            <p className="max-w-xl text-body-lg text-pretty text-fg-secondary">
              {CATALOG.length} React components, charts, templates and agent blocks in one smooth theme. Your AI tool asks before it builds, uses the real
              components, and checks the result after every deploy.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="md" trailingIcon={RiArrowRightLine} onPress={go("#/docs/installation")}>
                Start for free
              </Button>
              <Button size="md" variant="secondary" onPress={go("#/components")}>
                Browse components
              </Button>
            </div>
            <SignInGate compact className="max-w-full">
              <div className="flex max-w-full items-center gap-2 rounded-control-md border border-line bg-surface py-1.5 ps-4 pe-1.5">
                <RiTerminalBoxLine aria-hidden className="size-4 shrink-0 text-icon-secondary" />
                <code className="truncate font-code text-body-sm text-fg">{INSTALL}</code>
                <CopyButton value={INSTALL} iconOnly label="Copy the command" size="sm" variant="tertiary" />
              </div>
            </SignInGate>
          </CardPanel>
          <ul aria-label="Built with" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-3 py-2.5">
            {TECH.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-1.5 text-caption text-fg-secondary">
                <Icon aria-hidden className="size-3.5 text-icon-secondary" />
                {label}
              </li>
            ))}
          </ul>
        </Card>
      </Page>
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
          description={`Not screenshots. Each card is the real component: click, type, drag. ${FREE_COUNT} of them are free.`}
          action={
            <LinkButton href="#/components" variant="secondary" trailingIcon={RiArrowRightLine}>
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
    icon: RiQuestionAnswerLine,
    title: "It asks first",
    text: "Revamp or new? Your branding? Which corner radius? The design manager asks, shows examples, and saves your answers before anything is built.",
  },
  {
    icon: RiShapesLine,
    title: "It builds from the system",
    text: "The product designer uses the real components only. A test fails the build on hand-made look-alikes and on motion that skips the tokens.",
  },
  {
    icon: RiSearchEyeLine,
    title: "It checks after every deploy",
    text: "The QA checker opens the live site in light and dark, on desktop and phone, and tests overflow, hover, balance and contrast. Zero failures to ship.",
  },
];

function Team() {
  return (
    <section aria-labelledby="team" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="team"
          title="A design team of agents, in your AI tool"
          description="Rules and an MCP server that make Claude Code, Cursor or VS Code work like a small design team: a manager, a product designer, a motion designer, a reviewer and a QA checker, in order."
          action={
            <LinkButton href="#/docs/design-team" variant="secondary" trailingIcon={RiArrowRightLine}>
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

/* ── 4. The agent kit ────────────────────────────────────────────────────── */

const AGENT_KIT = ["composer", "task-list", "agent-progress", "questionnaire"];

function AgentKit() {
  return (
    <section aria-labelledby="agent-kit" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="agent-kit"
          title="Build your agent interface in an afternoon"
          description="The parts every agent product needs: a composer, thinking and progress, task lists, web search and questions back to the person."
          action={
            <LinkButton href="#/section/blocks" variant="secondary" trailingIcon={RiArrowRightLine}>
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

const TEMPLATES = ["ai-chat", "multi-agent-chat", "home-dashboard", "finance-dashboard", "project-board", "calendar-template"];

function Templates() {
  const [slug, setSlug] = useState(TEMPLATES[0]!);
  const entry = findEntry(slug);
  return (
    <section aria-labelledby="templates" className="flex flex-col gap-8">
      <Reveal>
        <SectionHeading
          id="templates"
          title="Whole screens, ready to ship"
          description="Templates are full pages built from the blocks and charts. They fit whatever space they are given, from a phone to a wide monitor."
          action={
            <LinkButton href="#/section/templates" variant="secondary" trailingIcon={RiArrowRightLine}>
              Browse all templates
            </LinkButton>
          }
        />
      </Reveal>
      <Reveal className="flex flex-col gap-4">
        {/* Six names don't fit a phone: the row scrolls sideways there. */}
        <div className="scrollbar-thin -mx-1 overflow-x-auto px-1 py-1">
          <PillTabList aria-label="Template">
            {TEMPLATES.map((id) => (
              <PillTab key={id} isSelected={slug === id} onSelect={() => setSlug(id)}>
                {findEntry(id)?.name ?? id}
              </PillTab>
            ))}
          </PillTabList>
        </div>
        {entry && (
          <Card variant="framed">
            <CardHeader
              title={entry.name}
              description={entry.summary}
              action={
                <Chip variant="compact" color="blue">
                  Included with Pro
                </Chip>
              }
            />
            <CardPanel className="h-128 flex-none overflow-hidden sm:h-160">
              {/* Keyed, so the new template fades in rather than swapping in place. */}
              <div key={slug} className="size-full animate-reveal">
                {(entry.demo ?? entry.preview)()}
              </div>
            </CardPanel>
          </Card>
        )}
      </Reveal>
    </section>
  );
}

/* ── 6. Charts ───────────────────────────────────────────────────────────── */

const CHARTS = ["revenue-chart", "funnel-chart", "heatmap-chart", "sankey-chart"];

function Charts() {
  return (
    <section aria-labelledby="charts" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading
          id="charts"
          title="Charts on one shell and one palette"
          description="Chart cards with tooltips, legends and a written description of the data, in colours that hold up in light and dark."
          action={
            <LinkButton href="#/section/charts" variant="secondary" trailingIcon={RiArrowRightLine}>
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

/* ── 7. One theme ────────────────────────────────────────────────────────── */

function ThemeShowcase() {
  const { resolvedTheme, setTheme } = useTheme();
  const control = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="themes" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
      <Reveal className="flex flex-col gap-6 lg:col-span-5">
        <SectionHeading
          id="themes"
          title="One smooth theme. Light and dark."
          description="Squircle corners that follow the height of each control, framed cards and a Cobalt accent. Switch here and watch the whole page change: same components, same code."
        />
        <div ref={control} className="flex flex-col gap-3">
          <SegmentedControl
            aria-label="Theme"
            selectedKeys={[resolvedTheme]}
            onSelectionChange={(keys) => {
              const next = [...keys][0] as "light" | "dark" | undefined;
              if (!next || next === resolvedTheme) return;
              const r = control.current?.getBoundingClientRect();
              setTheme(next, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
            }}
            className="flex w-full"
          >
            <SegmentedControlItem id="light" className="flex-1">
              Light
            </SegmentedControlItem>
            <SegmentedControlItem id="dark" className="flex-1">
              Dark
            </SegmentedControlItem>
          </SegmentedControl>
          <LinkButton href="#/docs/theming" variant="secondary" size="small" trailingIcon={RiArrowRightLine} className="self-start">
            Corner radius, accent and tokens
          </LinkButton>
        </div>
      </Reveal>
      <Reveal className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:col-span-7" delay={100}>
        <HeroSpecimen />
        <div className="flex flex-col gap-4">
          <Tile slug="switch-card" />
          <Tile slug="slide-to-confirm" />
        </div>
      </Reveal>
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
          description="Free to start, and the base library stays free. Pro is a one-time payment: no subscription and nothing that renews by itself."
          action={
            <LinkButton href="#/pricing" variant="secondary" trailingIcon={RiArrowRightLine}>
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
    icon: RiBox3Line,
    text: "Keep the components in node_modules and update them with a version bump.",
    body: <InstallCommand label="Install the package" command={(m) => installCommand(m, "@windesign-ds/react @windesign-ds/styles")} />,
    link: { label: "Installation", href: "#/docs/installation" },
  },
  {
    title: "Copy the source",
    icon: RiTerminalBoxLine,
    text: "Add one component, with the files it uses, as code you own and change.",
    body: <InstallCommand label="Add with the CLI" command={(m) => cliCommand(m, "add context-menu")} />,
    link: { label: "CLI", href: "#/docs/cli" },
  },
  {
    title: "Hand it to your AI",
    icon: RiRobot2Line,
    text: "The MCP server gives Claude Code, Cursor and VS Code the real components and rules.",
    body: <CodeBlock code="claude mcp add windesign -- npx -y @windesign-ds/mcp" language="bash" />,
    link: { label: "Set up your AI tool", href: "#/ai" },
  },
];

function WaysIn() {
  return (
    <section aria-labelledby="ways-in" className="flex flex-col gap-10">
      <Reveal>
        <SectionHeading id="ways-in" title="Three ways in" description="Pick the one that fits the project. They are the same components and tokens underneath." />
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
                <LinkButton href={link.href} variant="secondary" size="small" trailingIcon={RiArrowRightLine} className="self-start">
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

const FREE_POINTS = [`${FREE_COUNT} base components`, "The theme, tokens and both corner options", "CLI, MCP server and the design-team rules", "MIT licence, commercial use"];

function FreeTier() {
  return (
    <Reveal>
      <Card variant="framed" as="section" aria-labelledby="free">
        <CardPanel className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <h2 id="free" className="text-display-sm tracking-tight text-balance text-fg">
              The free tier is real, and it is open source
            </h2>
            <p className="max-w-xl text-body-lg text-pretty text-fg-secondary">
              No account, no card and no key. Install it, read the source, change it and ship it in a commercial product.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="md" trailingIcon={RiArrowRightLine} onPress={go("#/docs/installation")}>
                Install for free
              </Button>
              <LinkButton href={REPO_URL} target="_blank" rel="noreferrer" variant="secondary" leadingIcon={RiGithubFill}>
                Source on GitHub
              </LinkButton>
            </div>
          </div>
          <ul className="flex flex-col gap-3 lg:col-span-5">
            {FREE_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-body-md text-fg">
                <RiChatCheckLine aria-hidden className="mt-0.5 size-4.5 shrink-0 text-accent-600" />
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
        <p className="text-body-lg text-pretty text-fg-secondary">The short answers. The docs have the long ones.</p>
        <LinkButton href="#/docs/faq" variant="secondary" trailingIcon={RiArrowRightLine}>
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

function Closing() {
  return (
    <Reveal>
      <Card variant="framed" as="section" aria-labelledby="closing">
        <CardPanel className="flex flex-col items-center gap-6 px-6 py-16 text-center sm:py-20">
          <h2 id="closing" className="max-w-3xl text-display-md font-semibold tracking-tight text-balance text-fg">
            Start building agentic interfaces with {SITE_NAME}
          </h2>
          <p className="max-w-xl text-body-lg text-pretty text-fg-secondary">Start with one component. Keep the whole system, and the team that checks it.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="md" trailingIcon={RiArrowRightLine} onPress={go("#/docs/installation")}>
              Start for free
            </Button>
            <Button size="md" variant="secondary" onPress={go("#/pricing")}>
              See the plans
            </Button>
          </div>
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
      <Page className="gap-24 py-20 sm:gap-32 sm:py-24">
        <Components />
        <Team />
        <AgentKit />
        <Templates />
        <Charts />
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
