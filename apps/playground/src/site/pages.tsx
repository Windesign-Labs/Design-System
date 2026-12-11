import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityIcon, ArrowLeftIcon, ArrowRightIcon, ContrastIcon, DropletIcon, ExternalLinkIcon, LayersIcon, PaletteIcon, SearchIcon } from "@agenticuix/react";
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Checkbox,
  Chip,
  EmptyState,
  Input,
  Link,
  LinkButton,
  SearchField,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  TableOfContents,
  cx,
  focusRingNative,
} from "@agenticuix/react";
import { CodeBlock } from "./gated-code";
import type { IconComponent } from "@agenticuix/react";
import { CATALOG, GROUPS } from "../showcase/catalog";
import { PreviewWindow } from "../showcase/fit-preview";
import type { CatalogEntry, Group } from "../showcase/catalog";
import { InstallCommand, cliCommand, installCommand } from "./install-command";
import { sourceUrl } from "./meta";
import { isProEntry } from "./tier";
import { ProChip } from "./pro-chip";
import { CORE_GROUPS, PATTERN_GROUPS, entriesIn, groupSlug, go } from "./routes";

/* -------------------------------------------------------------------------- */
/*                                    Parts                                   */
/* -------------------------------------------------------------------------- */

/** Page container with the site's margins. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto flex w-full max-w-6xl flex-col px-5 sm:px-8", className)}>{children}</div>;
}


/** The trail above a page title. The last item is the page itself. */
type Crumb = { label: string; href?: string };

function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumb className="text-body-sm">
      {items.map((item, i) =>
        i === items.length - 1 ? (
          <BreadcrumbItem key={item.label} current>
            {item.label}
          </BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={item.label} href={item.href}>
            {item.label}
          </BreadcrumbItem>
        ),
      )}
    </Breadcrumb>
  );
}

/** The crumbs that lead to a group's overview. */
function groupTrail(group: Group): Crumb[] {
  if (group === "Foundations") return [{ label: "Foundations", href: "/section/foundations" }];
  if (PATTERN_GROUPS.includes(group)) return [{ label: "Patterns" }, { label: group, href: `/section/${groupSlug(group)}` }];
  return [
    { label: CORE_GROUPS.includes(group) ? "Core components" : "Advanced components", href: "/components" },
    { label: group, href: `/section/${groupSlug(group)}` },
  ];
}

export function PageHeader({ crumbs, title, lead, children }: { crumbs?: Crumb[]; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4">
      {crumbs && <Crumbs items={crumbs} />}
      <h1 className="text-display-sm font-semibold tracking-tight text-balance text-fg sm:text-display-md">{title}</h1>
      {lead && <p className="max-w-3xl text-body-lg text-pretty text-fg-secondary">{lead}</p>}
      {children}
    </header>
  );
}

/** A section title on the long pages, with an optional action on the right. */
export function SectionHeading({ id, title, description, action }: { id: string; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex max-w-2xl flex-col gap-2">
        {/* Balanced, so a title that wraps never leaves one or two words alone on the last line. */}
        <h2 id={id} className="scroll-mt-24 text-display-sm tracking-tight text-balance text-fg">
          {title}
        </h2>
        {description && <p className="text-body-lg text-balance text-fg-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export const NewChip = () => (
  <Chip variant="caption" color="blue">
    New
  </Chip>
);

/**
 * One entry as a card: the live preview on top, then its name and summary.
 * The name's link stretches over the whole card; the preview itself is inert.
 */
function EntryCard({ entry, size = "small" }: { entry: CatalogEntry; size?: "small" | "wide" | "page" }) {
  return (
    <article
      className={cx(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-surface border border-line bg-surface transition-[border-color,box-shadow] duration-(--ds-motion-duration-base)",
        "hover:border-line-control hover:shadow-raised",
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus",
      )}
    >
      {/* The whole component, never cropped: the window takes its height and only scales a very tall one down. */}
      <div inert className={cx("relative flex flex-1 items-center justify-center p-5", size === "small" ? "min-h-52" : "min-h-64")}>
        <PreviewWindow maxHeight={size === "small" ? 260 : size === "page" ? 420 : 520}>
          {entry.preview()}
        </PreviewWindow>
      </div>
      <div className="flex flex-col gap-1 border-t border-line px-4 py-3.5">
        <span className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2">
            <a href={`/components/${entry.slug}`} className="truncate text-body-md-strong text-fg outline-none after:absolute after:inset-0">
              {entry.name}
            </a>
            {isProEntry(entry) && <ProChip />}
          </span>
          <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-icon-secondary opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
        </span>
        <span className="line-clamp-2 text-body-sm text-fg-secondary">{entry.summary}</span>
      </div>
    </article>
  );
}

const WIDE: Group[] = ["Blocks", "Agent UI", "Charts", "Templates"];

function CardGrid({ group, entries }: { group: Group; entries: CatalogEntry[] }) {
  return (
    // grid-cols-1 is minmax(0, 1fr): a wide preview is clipped by its card instead of widening the page on phones.
    <div className={cx("grid grid-cols-1 gap-5", WIDE.includes(group) ? "lg:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
      {entries.map((entry) => (
        <EntryCard key={entry.slug} entry={entry} size={group === "Templates" ? "page" : WIDE.includes(group) ? "wide" : "small"} />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Home                                    */
/* -------------------------------------------------------------------------- */

/** A small form made of live components, so the first screen shows the system working. */
export function HeroSpecimen() {
  return (
    <div className="flex flex-col overflow-hidden rounded-surface border border-line bg-surface shadow-raised">
      <div className="flex flex-col gap-0.5 border-b border-line px-5 py-4">
        <span className="text-body-md-strong text-fg">New project</span>
        <span className="text-body-sm text-fg-secondary">Every control here is a live component.</span>
      </div>
      <div className="flex flex-col gap-5 p-5">
        <Input label="Project name" defaultValue="Atlas redesign" />
        <div className="flex flex-col gap-2">
          <span className="text-body-sm-strong text-fg">Plan</span>
          {/* Full width with even segments, so it lines up with the field above. */}
          <SegmentedControl aria-label="Plan" defaultSelectedKeys={["team"]} className="flex w-full">
            <SegmentedControlItem id="solo" className="flex-1">
              Solo
            </SegmentedControlItem>
            <SegmentedControlItem id="team" className="flex-1">
              Team
            </SegmentedControlItem>
            <SegmentedControlItem id="company" className="flex-1">
              Company
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="flex flex-col gap-3">
          <Switch defaultSelected>Notify the team</Switch>
          <Checkbox defaultSelected>Add the starter templates</Checkbox>
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5">
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
        <Button size="sm">Create project</Button>
      </div>
    </div>
  );
}

const STEPS: { title: string; text: string; file: string; language: string; code: string }[] = [
  {
    title: "Add the styles",
    text: "Import Tailwind, then the system's theme. It swaps Tailwind's palette for semantic colours, radii, shadows and text styles.",
    file: "src/styles.css",
    language: "css",
    code: `@import "tailwindcss";
@import "@agenticuix/styles/fonts.css";
@import "@agenticuix/styles/tailwind.css";

/* Let Tailwind see the classes the components use. */
@source "../node_modules/@agenticuix/react/dist";`,
  },
  {
    title: "Wrap the app",
    text: "ThemeProvider applies the theme and accent, and remembers each choice between visits.",
    file: "src/main.tsx",
    language: "tsx",
    code: `import { ThemeProvider } from "@agenticuix/react";
import "./styles.css";

createRoot(root).render(
  <ThemeProvider defaultTheme="light">
    <App />
  </ThemeProvider>,
);`,
  },
  {
    title: "Use the components",
    text: "Import from @agenticuix/react. Behaviour comes from React Aria, so keyboard and screen reader support come with it.",
    file: "src/save-bar.tsx",
    language: "tsx",
    code: `import { Button } from "@agenticuix/react";

export function SaveBar({ onSave }: { onSave: () => void }) {
  return <Button onPress={onSave}>Save changes</Button>;
}`,
  },
];

export function QuickStart() {
  return (
    <section aria-labelledby="quick-start" className="flex flex-col gap-8">
      <SectionHeading
        id="quick-start"
        title="Quick start"
        description="Install @agenticuix/react and @agenticuix/styles from npm (Tailwind CSS v4 and React 19), then three steps put them in an app. Or copy single components in as source with npx agenticuix@latest add <name>."
      />
      <ol className="flex flex-col">
        {STEPS.map((step, i) => (
          // The numbers sit on a rule that runs down to the next step.
          <li key={step.title} className="relative grid grid-cols-1 gap-4 ps-12 pb-10 last:pb-0 lg:grid-cols-12 lg:gap-8">
            {i < STEPS.length - 1 && <span aria-hidden className="absolute start-3.5 top-9 bottom-1 border-s border-line" />}
            <span
              aria-hidden
              className="absolute start-0 top-0 flex size-7 items-center justify-center rounded-full border border-line-control bg-canvas text-body-sm-strong text-fg tabular-nums"
            >
              {i + 1}
            </span>
            <div className="flex flex-col gap-2 lg:col-span-4">
              <h3 className="text-body-md-strong text-fg">{step.title}</h3>
              <p className="text-body-md text-fg-secondary">{step.text}</p>
            </div>
            <CodeBlock code={step.code} title={step.file} language={step.language} className="lg:col-span-8" />
          </li>
        ))}
      </ol>
    </section>
  );
}

const PRINCIPLES: { icon: IconComponent; title: string; text: string }[] = [
  {
    icon: AccessibilityIcon,
    title: "Accessible by default",
    text: "Interactive parts wrap React Aria, so focus, keyboard and screen reader behaviour are built in, with one focus ring everywhere.",
  },
  {
    icon: DropletIcon,
    title: "Styled only through tokens",
    text: "Components use semantic colours, radius roles, elevation and text styles. No hex values, no palette classes, no one-off sizes.",
  },
  {
    icon: LayersIcon,
    title: "Light and dark remap tokens",
    text: "Light and dark swap token values. Components never branch on theme, so a new look needs no component changes.",
  },
  {
    icon: ContrastIcon,
    title: "Contrast is tested",
    text: "Every text and background pairing is listed and checked for contrast in light and dark as part of the token tests.",
  },
];

export function Principles() {
  return (
    <section aria-labelledby="principles" className="flex flex-col gap-8">
      <SectionHeading id="principles" title="How it's built" description="The rules every component follows, checked in the repository's tests and agent guide." />
      <ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {PRINCIPLES.map(({ icon: PrincipleIcon, title, text }) => (
          <li key={title} className="flex flex-col gap-3">
            <PrincipleIcon aria-hidden className="size-6 text-accent-600" />
            <h3 className="text-body-md-strong text-fg">{title}</h3>
            <p className="text-body-md text-fg-secondary">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Contents pages                               */
/* -------------------------------------------------------------------------- */

const matches = (entry: CatalogEntry, query: string) =>
  !query || [entry.name, entry.summary, entry.group, ...(entry.aliases ?? [])].some((text) => text.toLowerCase().includes(query));

/** One group on the all-components page: its heading, then its cards. */
function GroupSection({ group, entries }: { group: Group; entries: CatalogEntry[] }) {
  const blurb = GROUPS.find((g) => g.name === group)?.blurb;
  const id = `group-${groupSlug(group)}`;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
        <div className="flex flex-col gap-1">
          <h2 id={id} className="flex items-center gap-2 text-title-md-strong text-fg">
            {group}
            <Badge>{entries.length}</Badge>
          </h2>
          {blurb && <p className="text-body-md text-fg-secondary">{blurb}</p>}
        </div>
        <LinkButton href={`/section/${groupSlug(group)}`} variant="secondary" size="small" trailingIcon={ArrowRightIcon} className="shrink-0">
          Overview
        </LinkButton>
      </div>
      <CardGrid group={group} entries={entries} />
    </section>
  );
}

export function ContentsPage({ groups, title, lead, crumbs, featured }: { groups: Group[]; title: string; lead: string; crumbs?: Crumb[]; /** Shown under the header, above the filter and the cards. */ featured?: ReactNode }) {
  const [filter, setFilter] = useState("");
  const query = filter.trim().toLowerCase();
  const total = groups.reduce((n, g) => n + entriesIn(g).length, 0);
  const shown = groups.map((group) => ({ group, entries: entriesIn(group).filter((e) => matches(e, query)) })).filter((g) => g.entries.length);
  const found = shown.reduce((n, g) => n + g.entries.length, 0);

  return (
    <Page className="gap-10 py-8 sm:py-10">
      <PageHeader crumbs={crumbs} title={title} lead={lead} />
      {featured}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField aria-label={`Filter ${title}`} placeholder={`Filter ${total} pages…`} value={filter} onChange={setFilter} className="w-full sm:max-w-xs" />
        <p aria-live="polite" className="text-body-sm text-fg-secondary tabular-nums">
          {query ? `${found} of ${total} shown` : `${total} ${total === 1 ? "page" : "pages"}`}
        </p>
      </div>
      {shown.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          variant="ruled"
          title="Nothing matches"
          description={`No page in ${title} matches “${filter.trim()}”. Try a shorter word or another name for it.`}
          actions={
            <Button variant="secondary" size="sm" onPress={() => setFilter("")}>
              Clear the filter
            </Button>
          }
        />
      ) : groups.length === 1 ? (
        <CardGrid group={groups[0]!} entries={shown[0]!.entries} />
      ) : (
        <div className="flex flex-col gap-14">
          {shown.map(({ group, entries }) => (
            <GroupSection key={group} group={group} entries={entries} />
          ))}
        </div>
      )}
    </Page>
  );
}

/** The crumbs for a group's overview page. */
export const sectionCrumbs = (group: Group): Crumb[] => {
  const trail = groupTrail(group);
  return [...trail.slice(0, -1), { label: group }];
};

/* -------------------------------------------------------------------------- */
/*                                   Detail                                   */
/* -------------------------------------------------------------------------- */

function Details({ entry, source, pro }: { entry: CatalogEntry; source?: string; pro: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-eyebrow uppercase text-fg-tertiary">Details</p>
      <dl className="flex flex-col gap-3 text-body-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-fg-secondary">Category</dt>
          <dd>
            <Link href={`/section/${groupSlug(entry.group)}`} variant="quiet" className="text-body-sm text-fg">
              {entry.group}
            </Link>
          </dd>
        </div>
        {entry.imports.length > 0 && (
          <div className="flex flex-col gap-1">
            <dt className="text-fg-secondary">Exports</dt>
            <dd className="flex flex-wrap gap-1">
              {entry.imports.map((name) => (
                <code key={name} className="rounded-xs bg-muted px-1 font-code text-caption text-fg">
                  {name}
                </code>
              ))}
            </dd>
          </div>
        )}
        <div className="flex flex-col gap-0.5">
          <dt className="text-fg-secondary">{pro ? "Licence" : "Package"}</dt>
          <dd className={pro ? "text-body-sm text-fg" : "font-code text-caption text-fg"}>{pro ? "Agentic DS Pro" : "@agenticuix/react"}</dd>
        </div>
        {source && (
          <div className="flex flex-col gap-0.5">
            <dt className="text-fg-secondary">Source</dt>
            <dd>
              <Link href={source} target="_blank" rel="noreferrer" variant="quiet" isExternal className="text-body-sm text-fg">
                GitHub
              </Link>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function PrevNext({ entry }: { entry: CatalogEntry }) {
  const index = CATALOG.indexOf(entry);
  const previous = CATALOG[index - 1];
  const next = CATALOG[index + 1];
  const card = "group flex flex-col gap-1 rounded-surface border border-line bg-surface p-4 transition-[border-color,box-shadow] hover:border-line-control hover:shadow-raised";
  return (
    <nav aria-label="Previous and next" className="grid grid-cols-1 gap-3 border-t border-line pt-8 sm:grid-cols-2">
      {previous ? (
        <a href={`/components/${previous.slug}`} className={cx(card, focusRingNative)}>
          <span className="flex items-center gap-1.5 text-body-sm text-fg-secondary">
            <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5 rtl:-scale-x-100" /> Previous
          </span>
          <span className="text-body-md-strong text-fg">{previous.name}</span>
        </a>
      ) : (
        <span />
      )}
      {next && (
        <a href={`/components/${next.slug}`} className={cx(card, "items-end text-end", focusRingNative)}>
          <span className="flex items-center gap-1.5 text-body-sm text-fg-secondary">
            Next <ArrowRightIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
          </span>
          <span className="text-body-md-strong text-fg">{next.name}</span>
        </a>
      )}
    </nav>
  );
}

export function DetailPage({ entry }: { entry: CatalogEntry }) {
  const article = useRef<HTMLElement>(null);
  const Demo = entry.demo ?? entry.preview;
  const isFoundation = entry.group === "Foundations";
  const isTemplate = entry.group === "Templates";
  const snippet = entry.imports.length ? `import { ${entry.imports.join(", ")} } from "@agenticuix/react";` : "";
  // Pro source isn't public: no GitHub link, and it installs only through a licensed CLI.
  const pro = isProEntry(entry);
  const source = pro ? undefined : sourceUrl(entry);
  const siblings = entriesIn(entry.group);
  const at = siblings.indexOf(entry);
  // The next few in the same group, wrapping round, so every page points somewhere new.
  const related = Array.from({ length: Math.min(4, siblings.length - 1) }, (_, i) => siblings[(at + 1 + i) % siblings.length]!);

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-12 px-5 py-8 sm:px-8 sm:py-10">
      <article ref={article} className="flex min-w-0 flex-1 flex-col gap-12">
        <PageHeader
          crumbs={[...groupTrail(entry.group), { label: entry.name }]}
          title={
            <span className="flex flex-wrap items-center gap-3">
              {entry.name}
              {pro && <ProChip variant="caption" />}
              {entry.isNew && <NewChip />}
            </span>
          }
          lead={entry.summary}
        >
          {(source || entry.aliases?.length) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {source && (
                <LinkButton href={source} target="_blank" rel="noreferrer" variant="secondary" size="small" trailingIcon={ExternalLinkIcon}>
                  View source
                </LinkButton>
              )}
              {entry.aliases?.length ? <span className="text-body-sm text-fg-secondary">Also called {entry.aliases.join(", ")}</span> : null}
            </div>
          )}
        </PageHeader>

        {isFoundation ? (
          <Demo />
        ) : (
          <section aria-labelledby="preview" className="flex flex-col gap-4">
            <h2 id="preview" className="scroll-mt-20 text-title-md-strong text-fg">
              Preview
            </h2>
            {/* site-preview: the live preview frame. */}
            <div className="site-preview overflow-hidden rounded-surface border border-line">
              <div className="flex items-center gap-2 border-b border-line bg-sunken px-4 py-2.5 text-body-sm text-fg-secondary">
                <PaletteIcon aria-hidden className="size-4 shrink-0" />
                Live and interactive. It follows the theme set in the header.
              </div>
              <div className={cx("flex min-h-96 items-center justify-center bg-surface", isTemplate ? "p-0" : "p-6 sm:p-10")}>
                <Demo />
              </div>
            </div>
          </section>
        )}

        {snippet && (
          <section aria-labelledby="installation" className="flex flex-col gap-6">
            <h2 id="installation" className="scroll-mt-20 text-title-md-strong text-fg">
              Installation
            </h2>
            <div className="flex flex-col gap-3">
              <h3 className="text-body-md-strong text-fg">Copy the source into your project</h3>
              <p className="text-body-md text-fg-secondary">
                The CLI copies the component and the files it uses into your project, and installs the npm packages it needs. The code is then yours to change.
              </p>
              <InstallCommand label="Add with the CLI" command={(m) => cliCommand(m, `add ${entry.slug}`)} />
            </div>
            {pro ? (
              <div className="flex flex-col gap-3">
                <h3 className="text-body-md-strong text-fg">Part of Agentic DS Pro</h3>
                <p className="text-body-md text-fg-secondary">
                  Pro components aren't in the npm package. Activate your licence key once on this computer, then run the command above. The CLI prints the
                  import to use.{" "}
                  <Link href="/pricing" variant="quiet" className="text-fg">
                    Get a licence
                  </Link>
                </p>
                <InstallCommand label="Activate your licence" command={(m) => cliCommand(m, "login <licence-key>")} />
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <h3 className="text-body-md-strong text-fg">Or install the package</h3>
                <p className="text-body-md text-fg-secondary">Keep the components in node_modules and update them with the package.</p>
                <InstallCommand label="Install the package" command={(m) => installCommand(m, "@agenticuix/react @agenticuix/styles")} />
                <CodeBlock code={snippet} language="tsx" />
              </div>
            )}
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related" className="flex flex-col gap-4">
            <h2 id="related" className="scroll-mt-20 text-title-md-strong text-fg">
              More in {entry.group}
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {related.map((other) => (
                <li key={other.slug}>
                  <a
                    href={`/components/${other.slug}`}
                    className={cx(
                      "group flex h-full flex-col gap-1 rounded-surface border border-line bg-surface p-4 transition-[border-color,box-shadow] hover:border-line-control hover:shadow-raised",
                      focusRingNative,
                    )}
                  >
                    <span className="flex items-center justify-between gap-3 text-body-md-strong text-fg">
                      {other.name}
                      <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-icon-secondary transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                    </span>
                    <span className="line-clamp-2 text-body-sm text-fg-secondary">{other.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <PrevNext entry={entry} />
      </article>

      <aside aria-label="Page details" className="hidden w-52 shrink-0 xl:block">
        <div className="sticky top-24 flex flex-col gap-8">
          {/* The routes live in the hash, so the contents mustn't write section ids into it. */}
          <TableOfContents containerRef={article} updateHash={false} />
          <Details entry={entry} source={source} pro={pro} />
        </div>
      </aside>
    </div>
  );
}

export function MissingPage({ path }: { path: string }) {
  return (
    <Page className="py-24">
      <EmptyState
        icon={SearchIcon}
        headingLevel={2}
        title="Page not found"
        description={`There's no page at ${path}. It may have moved; search the docs or start from the home page.`}
        actions={
          <Button variant="secondary" leadingIcon={ArrowLeftIcon} onPress={go("/home")}>
            Back to the home page
          </Button>
        }
      />
    </Page>
  );
}
