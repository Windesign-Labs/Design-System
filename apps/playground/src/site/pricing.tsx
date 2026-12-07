import { ArrowRightIcon, CheckIcon, MinusIcon } from "@windesign-ds/react";
import { Accordion, AccordionItem, Button, Card, CardPanel, Chip, LinkButton, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, cx, toast } from "@windesign-ds/react";
import tier from "../../../../tools/pro/tier.json";
import { CATALOG } from "../showcase/catalog";
import type { Group } from "../showcase/catalog";
import { FAQ_ITEMS } from "./docs-content";
import { Markdown } from "./docs";
import { SITE_NAME } from "./meta";
import { Page, PageHeader, SectionHeading } from "./pages";

/**
 * Plans: a free tier that is useful by itself, then one-time Pro plans. No
 * subscription. Which entries are Pro comes from tools/pro/tier.json, the same
 * file the CLI, the MCP server and the licence server read, and the counts come
 * from the catalogue, so the page can't go stale. Checkout is Dodo Payments:
 * each paid plan is a Dodo product with a License Key entitlement, and the key
 * from the purchase email unlocks Pro in the CLI and the MCP server.
 */

export const PRO_GROUPS = tier.proGroups as Group[];
/** Smart UI Pro, by catalogue entry: its group is Pro and it isn't one of the free exceptions. */
export const isProEntry = (entry: { slug: string; group: Group }) => PRO_GROUPS.includes(entry.group) && !tier.free.includes(entry.slug);
const countPro = (group: Group) => CATALOG.filter((entry) => entry.group === group && isProEntry(entry)).length;
export const FREE_COUNT = CATALOG.filter((entry) => !isProEntry(entry) && entry.group !== "Foundations").length;
export const PRO_COUNT = CATALOG.filter(isProEntry).length;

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
      "Every Smart Icon, in every style",
      "CLI and basic MCP server",
      "MIT licence, commercial use",
    ],
    cta: "Start for free",
    free: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$99",
    was: "$129",
    period: "one-time",
    blurb: "The full library, with a year of new releases.",
    seats: "1 developer, up to 3 computers",
    features: [
      "Everything in Starter",
      `${countPro("Agent UI") + countPro("Blocks")} agent kit pieces and blocks`,
      `${countPro("Charts")} more charts`,
      `${countPro("Templates")} full-screen templates`,
      `${countPro("Pro")} Pro components and effects`,
      "Agentic setup: design-team rules, intake, visual check",
      "Animated icons",
      "1 year of updates",
    ],
    cta: "Get Pro",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "$149",
    was: "$199",
    period: "one-time",
    blurb: "Pro, with every future release included.",
    seats: "1 developer, up to 3 computers",
    features: ["Everything in Pro", "Updates forever", "New templates and animated icons as they ship"],
    cta: "Get Lifetime",
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$399",
    was: "$499",
    period: "one-time",
    blurb: "Lifetime for the whole product team.",
    seats: "Up to 5 developers",
    features: ["Everything in Lifetime", "5 developer seats (15 computers)", "Use in an internal design system", "Priority support"],
    cta: "Get Team",
  },
];

const startFree = () => {
  window.location.hash = "#/docs/installation";
};

const buy = (plan: Plan) => () => {
  if (plan.free) return startFree();
  const url = checkoutUrl(plan.id);
  if (url) window.location.assign(url);
  else toast.show(`Checkout for ${plan.name} isn't connected yet. Everything in the free tier is ready to use.`);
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
              <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-600" />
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
  { feature: "Every Smart Icon, all styles", values: [true, true, true, true] },
  { feature: "CLI and basic MCP server", values: [true, true, true, true] },
  { feature: "Chat Starter and the first charts", values: [true, true, true, true] },
  { feature: "Agent kit and blocks", values: [false, true, true, true] },
  { feature: "All charts", values: [false, true, true, true] },
  { feature: "Templates", values: [false, true, true, true] },
  { feature: "Effects", values: [false, true, true, true] },
  { feature: "Design-team, intake and motion rules for agents", values: [false, true, true, true] },
  { feature: "Visual check command", values: [false, true, true, true] },
  { feature: "Animated icons", values: [false, true, true, true] },
  { feature: "Updates", values: ["Free tier", "1 year", "Forever", "Forever"] },
  { feature: "Developers", values: ["Unlimited", "1", "1", "Up to 5"] },
  { feature: "Commercial and client work", values: [true, true, true, true] },
];

function Mark({ value }: { value: string | boolean }) {
  if (value === true) return <CheckIcon aria-label="Included" className="size-4 text-accent-600" />;
  if (value === false) return <MinusIcon aria-label="Not included" className="size-4 text-fg-tertiary" />;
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
  { title: "Activate", text: "Run npx windesign-ds login with the key from your email. It unlocks Pro in the CLI and the MCP server." },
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
            <LinkButton href="#/docs/license" variant="secondary" trailingIcon={ArrowRightIcon}>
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
