import { RiArrowRightLine, RiCheckLine, RiSubtractLine } from "@remixicon/react";
import { Accordion, AccordionItem, Button, Card, CardPanel, Chip, LinkButton, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, cx, toast } from "@windesign-ds/react";
import { CATALOG } from "../showcase/catalog";
import type { Group } from "../showcase/catalog";
import { FAQ_ITEMS } from "./docs-content";
import { Markdown } from "./docs";
import { SITE_NAME } from "./meta";
import { Page, PageHeader, SectionHeading } from "./pages";

/**
 * Plans: a free tier that is useful by itself, then one-time Pro plans. No
 * subscription. The numbers of components come from the catalogue, so the page
 * can't go stale. Prices are in one place (PLANS) and checkout isn't connected
 * yet: the paid buttons say so.
 */

export const PRO_GROUPS: Group[] = ["Pro", "Blocks", "Agent UI", "Charts", "Templates"];
const count = (group: Group) => CATALOG.filter((entry) => entry.group === group).length;
export const FREE_COUNT = CATALOG.filter((entry) => !PRO_GROUPS.includes(entry.group) && entry.group !== "Foundations").length;
export const PRO_COUNT = CATALOG.filter((entry) => PRO_GROUPS.includes(entry.group)).length;

interface Plan {
  id: string;
  name: string;
  price: string;
  was?: string;
  period: string;
  blurb: string;
  seats: string;
  features: string[];
  cta: string;
  featured?: boolean;
  free?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    period: "free forever",
    blurb: "Everything you need to build a real product.",
    seats: "Unlimited developers",
    features: [
      `${FREE_COUNT} base components`,
      "Smooth design theme, light and dark",
      "Design tokens and both corner options",
      "CLI and MCP server",
      "Design-team and motion rules",
      "MIT licence, commercial use",
    ],
    cta: "Start for free",
    free: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$149",
    period: "one-time",
    blurb: "The full library, with a year of new releases.",
    seats: "1 developer",
    features: [
      "Everything in Starter",
      `${count("Blocks")} blocks and the agent kit`,
      `${count("Charts")} charts`,
      `${count("Templates")} full-screen templates`,
      `${count("Pro")} Pro components and effects`,
      "Visual check after every deploy",
      "1 year of updates",
    ],
    cta: "Get Pro",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "$199",
    was: "$249",
    period: "one-time",
    blurb: "Pro, with every future release included.",
    seats: "1 developer",
    features: ["Everything in Pro", "Updates forever", "New templates as they ship", "Priority answers by email"],
    cta: "Get Lifetime",
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$499",
    period: "one-time",
    blurb: "Lifetime for the whole product team.",
    seats: "Up to 10 developers",
    features: ["Everything in Lifetime", "10 developer seats", "Use in an internal design system", "Help setting up the agent rules"],
    cta: "Get Team",
  },
];

const startFree = () => {
  window.location.hash = "#/docs/installation";
};

const buy = (plan: Plan) => () => {
  if (plan.free) startFree();
  else toast.show(`Checkout for ${plan.name} opens at launch. Until then, everything in the free tier is ready to use.`);
};

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card variant="framed" as="article" className={cx("h-full", plan.featured && "ring-2 ring-accent-600")}>
      <div className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title-sm-strong text-fg">{plan.name}</h3>
          {plan.featured && (
            <Chip variant="compact" color="blue">
              Most popular
            </Chip>
          )}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-display-sm font-semibold tracking-tight text-fg tabular-nums">{plan.price}</span>
          {plan.was && <s className="text-body-md text-fg-tertiary tabular-nums">{plan.was}</s>}
          <span className="text-body-sm text-fg-secondary">{plan.period}</span>
        </p>
        <p className="min-h-10 text-body-sm text-pretty text-fg-secondary">{plan.blurb}</p>
      </div>
      <CardPanel className="flex flex-1 flex-col gap-4 p-4">
        <Button variant={plan.featured ? "primary" : "secondary"} onPress={buy(plan)} className="w-full">
          {plan.cta}
        </Button>
        <p className="text-caption text-fg-tertiary">{plan.seats}</p>
        <ul className="flex flex-col gap-2.5">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-body-sm text-fg">
              <RiCheckLine aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-600" />
              <span className="min-w-0">{feature}</span>
            </li>
          ))}
        </ul>
      </CardPanel>
    </Card>
  );
}

/** The four plans side by side. Used on the home page and the pricing page. */
export function PlanGrid() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {PLANS.map((plan) => (
        <li key={plan.id} className="min-w-0">
          <PlanCard plan={plan} />
        </li>
      ))}
    </ul>
  );
}

/* ── Comparison ──────────────────────────────────────────────────────────── */

const COMPARE: { feature: string; values: [string | boolean, string | boolean, string | boolean, string | boolean] }[] = [
  { feature: "Base components", values: [true, true, true, true] },
  { feature: "Smooth design theme and tokens", values: [true, true, true, true] },
  { feature: "CLI and MCP server", values: [true, true, true, true] },
  { feature: "Design-team, intake and motion rules", values: [true, true, true, true] },
  { feature: "Blocks and agent kit", values: [false, true, true, true] },
  { feature: "Charts", values: [false, true, true, true] },
  { feature: "Templates", values: [false, true, true, true] },
  { feature: "Effects", values: [false, true, true, true] },
  { feature: "Visual check command", values: [false, true, true, true] },
  { feature: "Updates", values: ["Free tier", "1 year", "Forever", "Forever"] },
  { feature: "Developers", values: ["Unlimited", "1", "1", "Up to 10"] },
  { feature: "Commercial and client work", values: [true, true, true, true] },
];

function Mark({ value }: { value: string | boolean }) {
  if (value === true) return <RiCheckLine aria-label="Included" className="size-4 text-accent-600" />;
  if (value === false) return <RiSubtractLine aria-label="Not included" className="size-4 text-fg-tertiary" />;
  return <span className="text-body-sm text-fg">{value}</span>;
}

function Compare() {
  return (
    <Card variant="framed">
      <CardPanel className="overflow-x-auto">
        <Table aria-label="Compare plans" size="sm">
          <TableHeader>
            <TableColumn isRowHeader>Feature</TableColumn>
            {PLANS.map((plan) => (
              <TableColumn key={plan.id}>{plan.name}</TableColumn>
            ))}
          </TableHeader>
          <TableBody>
            {COMPARE.map((row) => (
              <TableRow key={row.feature}>
                <TableCell className="whitespace-nowrap">{row.feature}</TableCell>
                {row.values.map((value, i) => (
                  <TableCell key={i}>
                    <Mark value={value} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardPanel>
    </Card>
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

const HOW: { title: string; text: string }[] = [
  { title: "Start free", text: "Install from npm or with the CLI. No account, no card, no key." },
  { title: "Buy once", text: "Pro is a single payment. Nothing renews by itself." },
  { title: "Activate", text: "Your licence key unlocks Pro in the CLI and the MCP server." },
  { title: "Keep it", text: "What you installed stays yours, even after the update period ends." },
];

export function PricingPage() {
  return (
    <Page className="gap-16 py-10 sm:gap-20 sm:py-14">
      <PageHeader
        crumbs={[{ label: "Pricing" }]}
        title="Buy once. Build forever."
        lead={`${SITE_NAME} is free to start and stays free for the base library. Pro is a one-time payment, not a subscription.`}
      />

      <PlanGrid />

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

      <section aria-labelledby="compare" className="flex flex-col gap-8">
        <SectionHeading
          id="compare"
          title="Compare plans"
          description={`The free tier has ${FREE_COUNT} components. Pro adds ${PRO_COUNT} more: blocks, charts, templates and effects.`}
          action={
            <LinkButton href="#/docs/license" variant="secondary" trailingIcon={RiArrowRightLine}>
              Read the licence
            </LinkButton>
          }
        />
        <Compare />
      </section>

      <section aria-labelledby="pricing-faq" className="flex flex-col gap-8">
        <SectionHeading id="pricing-faq" title="Questions" />
        <Faq />
      </section>
    </Page>
  );
}
