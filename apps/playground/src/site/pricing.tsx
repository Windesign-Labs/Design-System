import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BotIcon,
  BoxIcon,
  CalendarIcon,
  CheckIcon,
  ChecklistIcon,
  ContrastIcon,
  CrownIcon,
  DownloadIcon,
  EyeScanIcon,
  InfinityIcon,
  KeyIcon,
  LayersIcon,
  LayoutIcon,
  LeafIcon,
  MinusIcon,
  PaletteIcon,
  PlayIcon,
  PlugIcon,
  RefreshIcon,
  ShapesIcon,
  ShoppingCartIcon,
  SparklesIcon,
  TerminalIcon,
  UserIcon,
  UsersIcon,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { Accordion, AccordionItem, Button, Card, CardPanel, Chip, LinkButton, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, cx, toast } from "@agenticuix/react";
import { CATALOG } from "../showcase/catalog";
import type { Group } from "../showcase/catalog";
import { FAQ_ITEMS } from "./docs-content";
import { Markdown } from "./docs";
import { Page, PageHeader, SectionHeading } from "./pages";
import { navigate } from "./navigate";
import { CORE_GROUPS } from "./routes";
import { PRO_GROUPS, isProEntry } from "./tier";

/**
 * Plans: a free tier that is useful by itself, then one-time Pro plans. No
 * subscription. Which entries are Pro comes from tools/pro/tier.json, the same
 * file the CLI, the MCP server and the licence server read, and the counts come
 * from the catalogue, so the page can't go stale. Checkout is Dodo Payments:
 * each paid plan is a Dodo product with a License Key entitlement, and the key
 * from the purchase email unlocks Pro in the CLI and the MCP server.
 */

export { PRO_GROUPS, isProEntry };
const inGroup = (group: Group) => CATALOG.filter((entry) => entry.group === group);
const countFree = (group: Group) => inGroup(group).filter((entry) => !isProEntry(entry)).length;
export const FREE_COUNT = CATALOG.filter((entry) => !isProEntry(entry) && entry.group !== "Foundations").length;
export const PRO_COUNT = CATALOG.filter(isProEntry).length;
const CORE_COUNT = CORE_GROUPS.reduce((sum, group) => sum + inGroup(group).length, 0);
const ICONS = "1,374 icons in 16 styles";

/**
 * Dodo Payments checkout links. Test mode until the live products exist: set
 * VITE_DODO_MODE=live and the live product IDs (VITE_DODO_PRODUCT_PRO,
 * VITE_DODO_PRODUCT_LIFETIME, VITE_DODO_PRODUCT_TEAM) at build time.
 */
const DODO_LIVE = import.meta.env.VITE_DODO_MODE === "live";
const CHECKOUT_BASE = DODO_LIVE ? "https://checkout.dodopayments.com/buy" : "https://test.checkout.dodopayments.com/buy";
const PRODUCTS: Record<string, string | undefined> = DODO_LIVE
  ? { pro: import.meta.env.VITE_DODO_PRODUCT_PRO, lifetime: import.meta.env.VITE_DODO_PRODUCT_LIFETIME, team: import.meta.env.VITE_DODO_PRODUCT_TEAM }
  : { pro: "pdt_0NtaSNZQGRwE8AlXhnw6F", lifetime: "pdt_0NtaSEPDAAD1x3z6u7Yrx", team: "pdt_0NtaSUPZT7eVNHzVDrm6Z" };
export const checkoutUrl = (planId: string) => (PRODUCTS[planId] ? `${CHECKOUT_BASE}/${PRODUCTS[planId]}?quantity=1` : undefined);

interface Feature {
  icon: IconComponent;
  label: string;
  /** Part of the agentic setup: drawn in the accent, so it stands out. */
  agentic?: boolean;
}

interface Plan {
  id: string;
  name: string;
  icon: IconComponent;
  blurb: ReactNode;
  price: string;
  was?: string;
  /** The two short lines beside the price. */
  note: [string, string];
  features: Feature[];
  cta: string;
  featured?: boolean;
  free?: boolean;
}

/* What every Pro plan has, after its licence and updates lines. */
const PRO_FEATURES: Feature[] = [
  { icon: TerminalIcon, label: "Installation via CLI" },
  { icon: PlugIcon, label: "MCP server with the Pro tools" },
  { icon: BotIcon, label: "Agentic setup: a design team of 5 agents", agentic: true },
  { icon: ChecklistIcon, label: "Intake questions before every build", agentic: true },
  { icon: EyeScanIcon, label: "Visual check after every deploy", agentic: true },
  { icon: SparklesIcon, label: `Every Pro component (${PRO_COUNT} more)` },
  { icon: LayoutIcon, label: "Every Pro block, chart and template" },
  { icon: PaletteIcon, label: "Design tokens on Tailwind CSS 4" },
  { icon: ContrastIcon, label: "Light and dark, 7 accent colours" },
  { icon: PlayIcon, label: "Animated icons" },
  { icon: ShapesIcon, label: ICONS },
];

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    icon: LeafIcon,
    blurb: (
      <>
        The core of Agentic DS, <strong className="font-semibold text-fg">free</strong>. Perfect for indie developers.
      </>
    ),
    price: "Free",
    note: ["all the basics", "no card required"],
    features: [
      { icon: BadgeCheckIcon, label: "MIT licence, any number of developers" },
      { icon: LayersIcon, label: "Use it in unlimited projects" },
      { icon: InfinityIcon, label: "Keep the code forever" },
      { icon: RefreshIcon, label: "Free component updates" },
      { icon: TerminalIcon, label: "Installation via CLI" },
      { icon: PlugIcon, label: "MCP server for AI agents" },
      { icon: BoxIcon, label: `All ${CORE_COUNT} core components` },
      { icon: LayoutIcon, label: "Starter blocks, charts and templates" },
      { icon: PaletteIcon, label: "Design tokens on Tailwind CSS 4" },
      { icon: ContrastIcon, label: "Light and dark, 7 accent colours" },
      { icon: ShapesIcon, label: ICONS },
    ],
    cta: "Install now for free",
    free: true,
  },
  {
    id: "pro",
    name: "1 Year of Updates",
    icon: CalendarIcon,
    blurb: (
      <>
        Every <strong className="font-semibold text-fg">Agentic DS Pro</strong> component, block, chart and template, and the agentic setup.
      </>
    ),
    price: "$79",
    was: "$159",
    note: ["all in Pro", "paid once"],
    features: [
      { icon: UserIcon, label: "Single-developer licence, 3 computers" },
      { icon: LayersIcon, label: "Use it in unlimited projects" },
      { icon: InfinityIcon, label: "Keep the code forever" },
      { icon: RefreshIcon, label: "Pro updates for 1 year" },
      ...PRO_FEATURES,
    ],
    cta: "Buy and install now",
  },
  {
    id: "lifetime",
    name: "Lifetime Access",
    icon: CrownIcon,
    blurb: (
      <>
        Every <strong className="font-semibold text-fg">Agentic DS Pro</strong> component, block, chart and template, with updates forever.
      </>
    ),
    price: "$119",
    was: "$239",
    note: ["all in Pro", "paid once"],
    features: [
      { icon: UserIcon, label: "Single-developer licence, 3 computers" },
      { icon: LayersIcon, label: "Use it in unlimited projects" },
      { icon: InfinityIcon, label: "Keep the code forever" },
      { icon: RefreshIcon, label: "Pro updates forever" },
      ...PRO_FEATURES,
    ],
    cta: "Buy and install now",
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    icon: UsersIcon,
    blurb: (
      <>
        Everything in Lifetime, licensed for <strong className="font-semibold text-fg">up to 5 developers</strong>.
      </>
    ),
    price: "$199",
    was: "$399",
    note: ["all in Pro", "paid once"],
    features: [
      { icon: UsersIcon, label: "5-developer licence, 15 computers" },
      { icon: LayersIcon, label: "Use it in unlimited projects" },
      { icon: InfinityIcon, label: "Keep the code forever" },
      { icon: RefreshIcon, label: "Pro updates forever" },
      ...PRO_FEATURES,
    ],
    cta: "Buy and install now",
  },
];

const startFree = () => {
  navigate("/docs/installation");
};

const buy = (plan: Plan) => () => {
  if (plan.free) return startFree();
  const url = checkoutUrl(plan.id);
  if (url) window.location.assign(url);
  else toast.show(`Checkout for ${plan.name} isn't connected yet. Everything in the free tier is ready to use.`);
};

function PlanCard({ plan }: { plan: Plan }) {
  const Icon = plan.icon;
  return (
    <Card
      variant="framed"
      as="article"
      aria-label={plan.name}
      className={cx("relative isolate h-full overflow-hidden", plan.featured && "shadow-overlay ring-2 ring-accent-600")}
    >
      {/* The featured plan glows softly from its top corner. */}
      {plan.featured && <div aria-hidden className="pointer-events-none absolute -start-16 -top-24 -z-10 size-72 bg-radial from-accent-600/20 to-transparent to-70%" />}
      <div className="flex flex-col gap-5 px-4 pt-4 pb-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Icon aria-hidden className={cx("size-6", plan.featured ? "text-fg-accent" : "text-icon")} />
            {plan.featured ? (
              <Chip variant="caption" color="blue">
                Most popular
              </Chip>
            ) : !plan.free ? (
              <Chip variant="compact" color="rose">
                Launch offer
              </Chip>
            ) : null}
          </div>
          <h3 className="text-title-md-strong text-fg">{plan.name}</h3>
          <p className="text-body-sm text-pretty text-fg-secondary sm:min-h-15">{plan.blurb}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="flex items-baseline gap-2.5">
            <span className="text-display-md font-semibold tracking-tight text-fg tabular-nums">{plan.price}</span>
            {plan.was && (
              <s className="text-title-sm-emphasis text-fg-tertiary tabular-nums">
                <span className="sr-only">Was </span>
                {plan.was}
              </s>
            )}
          </p>
          <p className="text-body-sm text-fg-secondary">
            {plan.note[0]} · {plan.note[1]}
          </p>
        </div>
        <Button
          size="md"
          variant={plan.featured ? "primary" : "secondary"}
          onPress={buy(plan)}
          leadingIcon={plan.free ? DownloadIcon : ShoppingCartIcon}
          className="w-full"
        >
          {plan.cta}
        </Button>
      </div>
      <CardPanel className="flex flex-1 flex-col p-4">
        <ul className="flex flex-col gap-3">
          {plan.features.map(({ icon: FeatureIcon, label, agentic }) => (
            <li key={label} className="flex items-start gap-3 text-body-sm text-fg">
              <FeatureIcon aria-hidden className={cx("mt-px size-4.5 shrink-0", agentic ? "text-fg-accent" : "text-icon-secondary")} />
              <span className={cx("min-w-0 text-pretty", agentic && "font-medium")}>{label}</span>
            </li>
          ))}
        </ul>
      </CardPanel>
    </Card>
  );
}

/** The launch offer, above the plans. */
function LaunchBanner() {
  return (
    <p className="flex flex-wrap items-center justify-center gap-2 text-center text-body-sm text-fg-secondary">
      <Chip variant="compact" color="rose">
        Launch offer
      </Chip>
      <span>50% off every Pro plan. Paid once: no subscription and no auto-renewal.</span>
    </p>
  );
}

/** The four plans side by side. Used on the home page and the pricing page. */
export function PlanGrid() {
  return (
    <div className="flex flex-col gap-6">
      <LaunchBanner />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => (
          <li key={plan.id} className="min-w-0">
            <PlanCard plan={plan} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Comparison ──────────────────────────────────────────────────────────── */

type Value = string | boolean;
type Row = { feature: string; values: [Value, Value, Value, Value] };
const all = (value: Value): Row["values"] => [value, value, value, value];
const pro = (value: Value): Row["values"] => [false, value, value, value];
const split = (group: Group, label: string): Row => {
  const total = inGroup(group).length;
  return { feature: label, values: [`${countFree(group)} of ${total}`, `All ${total}`, `All ${total}`, `All ${total}`] };
};

/** The full breakdown: what every plan has, section by section. */
const COMPARE: { section: string; icon: IconComponent; rows: Row[] }[] = [
  {
    section: "Licence and updates",
    icon: KeyIcon,
    rows: [
      { feature: "Developers", values: ["Any number", "1", "1", "Up to 5"] },
      { feature: "Computers", values: ["Any number", "3", "3", "15"] },
      { feature: "Unlimited projects, commercial and client work", values: all(true) },
      { feature: "Keep the code forever", values: all(true) },
      { feature: "Updates", values: ["Free tier", "1 year", "Forever", "Forever"] },
      { feature: "Priority support", values: [false, false, false, true] },
    ],
  },
  {
    section: "Components",
    icon: BoxIcon,
    rows: [
      { feature: "Core components (buttons, inputs, file upload, toggles…)", values: all(`All ${CORE_COUNT}`) },
      split("Agent UI", "Agent UI"),
      split("Effects", "Effects and animated components"),
      split("Charts", "Charts"),
      split("Blocks", "Blocks"),
      split("Templates", "Full-screen templates"),
    ],
  },
  {
    section: "Agentic setup",
    icon: BotIcon,
    rows: [
      { feature: "MCP server for Claude Code, Cursor and VS Code", values: ["Free components", "Everything", "Everything", "Everything"] },
      { feature: "Design team of 5 agents: manager, designer, motion, content, QA", values: pro(true) },
      { feature: "Intake questions before every build", values: pro(true) },
      { feature: "Motion, reuse and design-principle rules", values: pro(true) },
      { feature: "Visual check after every deploy (npx agenticuix check)", values: pro(true) },
      { feature: "Rules copied into your project (npx agenticuix init)", values: pro(true) },
    ],
  },
  {
    section: "Design and tools",
    icon: PaletteIcon,
    rows: [
      { feature: "CLI: copy any component in as source", values: ["Free components", "Everything", "Everything", "Everything"] },
      { feature: "Design tokens on Tailwind CSS 4", values: all(true) },
      { feature: "Light and dark, 7 accent colours, corner options", values: all(true) },
      { feature: ICONS, values: all(true) },
      { feature: "Animated icons", values: pro(true) },
    ],
  },
];

function Mark({ value }: { value: Value }) {
  if (value === true) return <CheckIcon aria-label="Included" className="size-4 text-fg-accent" />;
  if (value === false) return <MinusIcon aria-label="Not included" className="size-4 text-fg-tertiary" />;
  return <span className="text-body-sm text-fg">{value}</span>;
}

function Compare() {
  return (
    <div className="flex flex-col gap-4">
      {COMPARE.map(({ section, icon: Icon, rows }) => (
        <Card key={section} variant="framed">
          <h3 className="flex items-center gap-2 px-4 py-2.5 text-body-md-strong text-fg">
            <Icon aria-hidden className="size-4.5 text-icon-secondary" />
            {section}
          </h3>
          <CardPanel className="overflow-x-auto">
            <Table aria-label={section} size="sm">
              <TableHeader>
                <TableColumn isRowHeader>Feature</TableColumn>
                {PLANS.map((plan) => (
                  <TableColumn key={plan.id}>{plan.name}</TableColumn>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell className="min-w-64">{row.feature}</TableCell>
                    {row.values.map((value, i) => (
                      <TableCell key={i} className="whitespace-nowrap">
                        <Mark value={value} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardPanel>
        </Card>
      ))}
    </div>
  );
}

/** The questions people ask before buying, as an accordion. */
export function Faq({ limit }: { limit?: number }) {
  const items = limit ? FAQ_ITEMS.slice(0, limit) : FAQ_ITEMS;
  return (
    <Card variant="framed">
      <CardPanel className="px-5">
        <Accordion className="border-t-0 [&>*:last-child]:border-b-0">
          {items.map((item) => (
            <AccordionItem key={item.question} id={item.question} title={item.question}>
              <Markdown source={item.answer} />
            </AccordionItem>
          ))}
        </Accordion>
      </CardPanel>
    </Card>
  );
}

/* ── The agentic setup, explained ────────────────────────────────────────── */

const AGENTIC: { icon: IconComponent; title: string; text: string }[] = [
  { icon: ChecklistIcon, title: "It asks first", text: "Before anything is built, the design manager asks about your brand, corners, light and dark, and whether it is a revamp or a new product." },
  { icon: BotIcon, title: "A design team builds", text: "Five agents work in order: manager, product designer, motion designer, content and accessibility reviewer, QA checker. Each one has gates to pass." },
  { icon: BoxIcon, title: "Only real components", text: "The agents build from Agentic DS itself, never look-alikes, and follow the motion, reuse and design-principle rules." },
  { icon: EyeScanIcon, title: "It checks every deploy", text: "npx agenticuix check opens the live site in light, dark, desktop and phone, and fails on anything that breaks the rules." },
];

function AgenticSetup() {
  return (
    <section aria-labelledby="agentic" className="flex flex-col gap-8">
      <SectionHeading
        id="agentic"
        title="Pro includes the agentic setup"
        description="Not just components: a design team of agents in Claude Code, Cursor or VS Code, through the MCP server and the CLI."
        action={
          <LinkButton href="/docs/design-team" variant="secondary" trailingIcon={ArrowRightIcon}>
            How the team works
          </LinkButton>
        }
      />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {AGENTIC.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex flex-col gap-3 rounded-surface border border-line bg-surface p-5">
            <span aria-hidden className="flex size-9 items-center justify-center rounded-control-md bg-accent-600/12 text-fg-accent">
              <Icon className="size-4.5" />
            </span>
            <h3 className="text-body-md-strong text-fg">{title}</h3>
            <p className="text-body-sm text-pretty text-fg-secondary">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const HOW: { title: string; text: string }[] = [
  { title: "Start free", text: "Install from npm or with the CLI. No account, no card, no key." },
  { title: "Buy once", text: "Pro is a single payment. Nothing renews by itself." },
  { title: "Activate", text: "Run npx agenticuix login with the key from your email. It unlocks Pro in the CLI and the MCP server." },
  { title: "Keep it", text: "What you installed stays yours, even after the update period ends." },
];

export function PricingPage() {
  return (
    <Page className="gap-16 py-10 sm:gap-20 sm:py-14">
      <PageHeader
        crumbs={[{ label: "Pricing" }]}
        title="Buy once. Build forever."
        lead="Keep the code forever and use it in unlimited projects. Pro updates for one year or forever. No subscription, no auto-renewal."
      />

      <PlanGrid />

      <AgenticSetup />

      <section aria-labelledby="compare" className="flex flex-col gap-8">
        <SectionHeading
          id="compare"
          title="Everything in each plan"
          description={`The free tier has ${FREE_COUNT} components. Pro adds ${PRO_COUNT} more, and the agentic setup.`}
          action={
            <LinkButton href="/docs/license" variant="secondary" trailingIcon={ArrowRightIcon}>
              Read the licence
            </LinkButton>
          }
        />
        <Compare />
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-8">
        <SectionHeading id="how" title="How it works" />
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-2 rounded-surface border border-line bg-surface p-5">
              <span aria-hidden className="font-mono text-caption text-fg-tertiary tabular-nums">
                0{i + 1}
              </span>
              <h3 className="text-body-md-strong text-fg">{step.title}</h3>
              <p className="text-body-sm text-pretty text-fg-secondary">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="pricing-faq" className="flex flex-col gap-8">
        <SectionHeading id="pricing-faq" title="Questions" />
        <Faq />
      </section>
    </Page>
  );
}
